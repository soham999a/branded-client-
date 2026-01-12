import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import crypto from "crypto";

export async function POST(req: Request) {
    const payload = await req.text();
    const signature = req.headers.get("x-dodo-signature");

    // 1. Verify Signature (Dodo specific logic placeholder)
    /*
    const expectedSignature = crypto
        .createHmac("sha256", process.env.DODO_PAYMENTS_WEBHOOK_SECRET!)
        .update(payload)
        .digest("hex");

    if (signature !== expectedSignature) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
    */

    const event = JSON.parse(payload);
    const eventId = event.id;

    try {
        // 2. Idempotency Check
        const { data: existing } = await supabase
            .from("processed_webhooks")
            .select("*")
            .eq("provider_event_id", eventId)
            .single();

        if (existing) {
            return NextResponse.json({ status: "already processed" });
        }

        // 3. Handle Event
        if (event.type === "invoice.paid") {
            const dodoInvoiceId = event.data.invoice_id;
            const amountCents = event.data.amount;

            // Find matching invoice in Supabase
            // Note: In real app, you'd store dodo_invoice_id when creating it
            const { data: invoice, error: invoiceError } = await supabase
                .from("invoices")
                .select("id")
                .eq("stripe_invoice_id", dodoInvoiceId) // Assuming we reuse this column for Dodo IDs
                .single();

            if (invoice) {
                // Update Invoice Status
                await supabase
                    .from("invoices")
                    .update({ status: "paid" })
                    .eq("id", invoice.id);

                // Log Payment
                await supabase.from("payments").insert([{
                    invoice_id: invoice.id,
                    provider: "dodo",
                    provider_payment_id: event.data.payment_id,
                    amount_cents: amountCents,
                    status: "succeeded"
                }]);
            }
        }

        // 4. Mark Event as Processed
        await supabase.from("processed_webhooks").insert([{
            provider_event_id: eventId,
            provider: "dodo"
        }]);

        return NextResponse.json({ status: "success" });
    } catch (error: any) {
        console.error("Webhook error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
