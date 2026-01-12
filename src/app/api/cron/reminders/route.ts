import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { resend } from "@/lib/resend";
import { getInvoiceEmailHtml, EmailTone } from "@/lib/emailTemplates";

export async function GET(req: Request) {
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const today = new Date();

        // 1. Fetch invoices that are 'sent' or 'overdue'
        const { data: invoices, error } = await supabase
            .from("invoices")
            .select("*, client:clients(name, email), freelancer:freelancers(brand_name)")
            .in("status", ["sent", "overdue"]);

        if (error) throw error;

        let sentCount = 0;

        for (const invoice of invoices) {
            const dueDate = new Date(invoice.due_date);
            const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

            let tone: EmailTone | null = null;
            let label = "";

            if (diffDays === 3) {
                tone = "friendly";
                label = "Upcoming reminder (3 days)";
            } else if (diffDays === 0) {
                tone = "neutral";
                label = "Due date reminder";
            } else if (diffDays < 0 && Math.abs(diffDays) % 3 === 0) {
                // Every 3 days after due date
                tone = "firm";
                label = `Overdue reminder (${Math.abs(diffDays)} days)`;
            }

            if (tone) {
                // Check if we already sent a reminder for this invoice today to avoid double-sending
                const { data: existing } = await supabase
                    .from("reminders")
                    .select("id")
                    .eq("invoice_id", invoice.id)
                    .gte("sent_at", new Date(today.setHours(0, 0, 0, 0)).toISOString())
                    .single();

                if (!existing) {
                    const html = getInvoiceEmailHtml({
                        freelancerName: invoice.freelancer.brand_name,
                        clientName: invoice.client.name,
                        invoiceNumber: invoice.id.slice(0, 8),
                        amount: `$${(invoice.amount_cents / 100).toFixed(2)}`,
                        dueDate: new Date(invoice.due_date).toLocaleDateString(),
                        paymentLink: `${process.env.NEXT_PUBLIC_APP_URL}/client/${invoice.client_id}`,
                        tone
                    });

                    await resend.emails.send({
                        from: "ClientPort <notifications@resend.dev>", // Replace with verified domain in prod
                        to: invoice.client.email,
                        subject: tone === "firm" ? "URGENT: Invoice Overdue" : "Invoice Reminder",
                        html
                    });

                    // Log reminder
                    await supabase.from("reminders").insert({
                        invoice_id: invoice.id,
                        reminder_day: diffDays,
                        channel: "email"
                    });

                    sentCount++;
                }
            }

            // Auto-update status to 'overdue' if needed
            if (diffDays < 0 && invoice.status === "sent") {
                await supabase.from("invoices").update({ status: "overdue" }).eq("id", invoice.id);
            }
        }

        return NextResponse.json({ success: true, remindersSent: sentCount });
    } catch (error: any) {
        console.error("Cron Reminder Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
