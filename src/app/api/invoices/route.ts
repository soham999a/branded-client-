import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

const DODO_API_URL = "https://api.dodopayments.com/v1"; // Replace with real Dodo URL

export async function POST(req: Request) {
    try {
        const { clientId, freelancerId, items, amountCents, currency, dueDate } = await req.json();

        if (!clientId || !freelancerId || !amountCents) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // 1. Create invoice in Supabase as DRAFT
        const { data: invoice, error: invoiceError } = await supabase
            .from("invoices")
            .insert([{
                client_id: clientId,
                freelancer_id: freelancerId,
                amount_cents: amountCents,
                currency: currency || "USD",
                status: "draft",
                due_date: dueDate
            }])
            .select()
            .single();

        if (invoiceError) throw invoiceError;

        // 2. Call Dodo Payments API (Simplified)
        // In a real implementation, you'd create a Dodo invoice object here
        /*
        const dodoResponse = await fetch(`${DODO_API_URL}/invoices`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${process.env.DODO_PAYMENTS_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                amount: amountCents,
                currency,
                customer_email: clientEmail,
                ...
            })
        });
        const dodoInvoice = await dodoResponse.json();
        */

        // 3. Mark as SENT in Supabase (manual "send" step)
        await supabase
            .from("invoices")
            .update({ status: "sent" })
            .eq("id", invoice.id);

        return NextResponse.json({ success: true, invoiceId: invoice.id });
    } catch (error: any) {
        console.error("Invoice API error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
