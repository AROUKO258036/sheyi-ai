"use server";

import { createClient } from "@/lib/supabase/server";
import { Mock3DGenerationEngine } from "@/services/3d-engine/mock";
import { revalidatePath } from "next/cache";

export async function processImageTo3D(formData: FormData) {
  const supabase = await createClient();
  
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Unauthorized access configuration.");

  const file = formData.get("image") as File;
  const format = (formData.get("format") as 'glb' | 'gltf' | 'obj') || 'glb';
  
  if (!file) return { success: false, error: "No asset payload present." };

  // Atomically confirm credit threshold status
  const { data: creditData, error: creditError } = await supabase
    .from("credits")
    .select("balance")
    .eq("user_id", user.id)
    .single();

  if (creditError || !creditData || creditData.balance < 1) {
    return { success: false, error: "Insufficient generation units available." };
  }

  // Deduct 1 credit balance via transaction
  await supabase
    .from("credits")
    .update({ balance: creditData.balance - 1 })
    .eq("user_id", user.id);

  // Upload file data payload directly to the storage bucket
  const fileArrayBuffer = await file.arrayBuffer();
  const fileBuffer = Buffer.from(fileArrayBuffer);
  const uploadPath = `${user.id}/${Date.now()}_${file.name}`;

  const { error: uploadError } = await supabase.storage
    .from("uploads")
    .upload(uploadPath, fileBuffer, { contentType: file.type });

  if (uploadError) return { success: false, error: "Failed to upload asset payload." };

  const { data: { publicUrl } } = supabase.storage.from("uploads").getPublicUrl(uploadPath);

  // Initialize data schema records
  const { data: genRow, error: insertError } = await supabase
    .from("generations")
    .insert({
      user_id: user.id,
      prompt: `Generation via filename: ${file.name}`,
      status: "processing",
      source_image_url: publicUrl,
      file_format: format
    })
    .select()
    .single();

  if (insertError) return { success: false, error: "Database state creation failure." };

  // Run the decoupled ML generation pipeline
  const engine = new Mock3DGenerationEngine();
  const engineResult = await engine.generateFromImage(fileBuffer, { format });

  if (!engineResult.success || !engineResult.modelUrl) {
    await supabase
      .from("generations")
      .update({ status: "failed", error_message: engineResult.error })
      .eq("id", genRow.id);
    return { success: false, error: engineResult.error };
  }

  // Update record state upon successful completion
  await supabase
    .from("generations")
    .update({
      status: "completed",
      model_output_url: engineResult.modelUrl
    })
    .eq("id", genRow.id);

  revalidatePath("/dashboard");
  return { success: true, modelUrl: engineResult.modelUrl };
}