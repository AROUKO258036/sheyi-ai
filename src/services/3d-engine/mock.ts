import { I3DGenerationEngine, GenerationOptions, GenerationResult } from "./base";

export class Mock3DGenerationEngine implements I3DGenerationEngine {
  async generateFromImage(imageBuffer: Buffer, options: GenerationOptions): Promise<GenerationResult> {
    // Mimic deep learning model generation and optimization passes
    await new Promise((resolve) => setTimeout(resolve, 8000));

    if (imageBuffer.length === 0) {
      return { success: false, error: "Empty or malformed payload sent to image encoder." };
    }

    // Returns a production-tested placeholder asset matching the requested layout extension
    const formatUrls: Record<string, string> = {
      glb: "https://modelviewer.dev/shared-assets/models/Astronaut.glb",
      gltf: "https://modelviewer.dev/shared-assets/models/Astronaut.glb",
      obj: "https://modelviewer.dev/shared-assets/models/Astronaut.glb"
    };

    return {
      success: true,
      modelUrl: formatUrls[options.format] || formatUrls.glb
    };
  }
}