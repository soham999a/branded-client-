import nodemailer from "nodemailer";
import { supabaseAdmin } from "./supabaseAdmin";

export interface SMTPConfig {
    host: string;
    port: number;
    user: string;
    pass: string;
    fromEmail: string;
}

/**
 * Creates a transporter dynamically based on provided config
 */
export function createDynamicTransporter(config: SMTPConfig) {
    return nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.port === 465, // true for 465, false for other ports
        auth: {
            user: config.user,
            pass: config.pass,
        },
    });
}

/**
 * Fetches platform default SMTP settings from database
 */
export async function getPlatformDefaultSMTP(): Promise<SMTPConfig | null> {
    const { data, error } = await supabaseAdmin
        .from("platform_settings")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(1)
        .single();

    if (error || !data) return null;

    return {
        host: data.default_smtp_host,
        port: data.default_smtp_port,
        user: data.default_smtp_user,
        pass: data.default_smtp_pass,
        fromEmail: data.default_from_email,
    };
}
