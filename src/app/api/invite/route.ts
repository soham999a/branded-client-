import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { createDynamicTransporter, getPlatformDefaultSMTP, SMTPConfig } from "@/lib/nodemailer";
import { getInviteEmailHtml } from "@/lib/emailTemplates";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: Request) {
    try {
        const { email, name, userId, userEmail, userDisplayName } = await req.json();

        if (!email || !name || !userId) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // 0. Ensure user record exists in Supabase (Auto-heal User)
        const { data: userData, error: userLookupError } = await supabaseAdmin
            .from("users")
            .select("id")
            .eq("id", userId)
            .single();

        if (userLookupError && userLookupError.code === "PGRST116") {
            const { error: userCreateError } = await supabaseAdmin
                .from("users")
                .insert([{
                    id: userId,
                    email: userEmail || `${userId}@placeholder.com`,
                    name: userDisplayName,
                    role: "freelancer"
                }]);
            if (userCreateError) throw new Error(`Profile sync failed (user): ${userCreateError.message}`);
        }

        // 1. Get or create freelancer profile
        let { data: freelancer, error: freelancerError } = await supabaseAdmin
            .from("freelancers")
            .select("*")
            .eq("user_id", userId)
            .single();

        if (freelancerError && freelancerError.code === "PGRST116") {
            const { data: newFreelancer, error: createError } = await supabaseAdmin
                .from("freelancers")
                .insert([{
                    user_id: userId,
                    brand_name: userDisplayName || "My Brand"
                }])
                .select()
                .single();

            if (createError) throw new Error(`Profile sync failed (freelancer): ${createError.message}`);
            freelancer = newFreelancer;
        } else if (freelancerError) {
            throw new Error(`Database error: ${freelancerError.message}`);
        }

        if (!freelancer) throw new Error("Could not initialize freelancer profile.");

        // 2. Create client record
        const { data: client, error: clientError } = await supabaseAdmin
            .from("clients")
            .insert([{
                email,
                name,
                freelancer_id: freelancer.id,
                status: "pending"
            }])
            .select()
            .single();

        if (clientError) throw clientError;

        // 3. Generate invite token
        const token = uuidv4();
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        const { error: inviteError } = await supabaseAdmin
            .from("invites")
            .insert([{
                freelancer_id: freelancer.id,
                client_id: client.id,
                email,
                token,
                expires_at: expiresAt.toISOString(),
                status: "pending"
            }]);

        if (inviteError) throw inviteError;

        // 4. White-Label Email Logic
        const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/accept-invite?token=${token}`;

        // Determine SMTP Config: Freelancer Custom OR Platform Default
        let smtpConfig: SMTPConfig | null = null;

        if (freelancer.smtp_host && freelancer.smtp_user && freelancer.smtp_pass) {
            // Use Freelancer's own SMTP
            smtpConfig = {
                host: freelancer.smtp_host,
                port: freelancer.smtp_port || 587,
                user: freelancer.smtp_user,
                pass: freelancer.smtp_pass,
                fromEmail: freelancer.smtp_from_email || freelancer.smtp_user
            };
        } else {
            // Fallback to Platform Default
            smtpConfig = await getPlatformDefaultSMTP();
        }

        if (smtpConfig) {
            try {
                const transporter = createDynamicTransporter(smtpConfig);
                await transporter.sendMail({
                    from: `"${freelancer.brand_name}" <${smtpConfig.fromEmail}>`,
                    to: email,
                    subject: `You're invited to your portal by ${freelancer.brand_name}`,
                    html: getInviteEmailHtml({
                        freelancerName: freelancer.brand_name,
                        clientName: name,
                        inviteLink
                    }),
                });
                console.log(`Email sent via ${freelancer.smtp_host ? 'Freelancer' : 'Platform'} SMTP`);
            } catch (emailError) {
                console.error("Email sending failed:", emailError);
            }
        }

        return NextResponse.json({ success: true, clientId: client.id });
    } catch (error: any) {
        console.error("Invite API error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
