import { NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-01-27" as any,
});

// Configure system bypass parameters via custom programmatic instantiation
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  const payloadBody = await req.text();
  const signature = (await headers()).get("stripe-signature")!;

  let stripeEvent: Stripe.Event;

  try {
    stripeEvent = stripe.webhooks.constructEvent(
      payloadBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    return NextResponse.json({ error: `Signature verification failed: ${err.message}` }, { status: 400 });
  }

  const { type: eventType, data: eventData } = stripeEvent;

  if (eventType === "checkout.session.completed") {
    const session = eventData.object as Stripe.Checkout.Session;
    const clientCustomerId = session.client_reference_id;
    const stripeSubscriptionId = session.subscription as string;
    const stripeCustomerId = session.customer as string;

    if (!clientCustomerId) {
      return NextResponse.json({ error: "Missing identity mapping metadata context." }, { status: 400 });
    }

    // Determine target credit balance based on purchase tier
    const lineItems = await stripe.checkout.sessions.listLineItems(session.id);
    const description = lineItems.data[0]?.description?.toLowerCase() || "";
    
    let tier = "free";
    let calculatedCredits = 5;

    if (description.includes("pro")) {
      tier = "pro";
      calculatedCredits = 500;
    } else if (description.includes("enterprise")) {
      tier = "enterprise";
      calculatedCredits = 999999;
    }

    // Atomically execute record logic synchronization updates
    await supabaseAdmin
      .from("subscriptions")
      .update({
        stripe_customer_id: stripeCustomerId,
        stripe_subscription_id: stripeSubscriptionId,
        plan_tier: tier,
        status: "active",
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      })
      .eq("user_id", clientCustomerId);

    await supabaseAdmin
      .from("credits")
      .update({ balance: calculatedCredits })
      .eq("user_id", clientCustomerId);
  }

  return NextResponse.json({ processed: true }, { status: 200 });
}