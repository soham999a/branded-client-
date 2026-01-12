import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
    try {
        const { filePath } = await req.json();

        if (!filePath) {
            return NextResponse.json({ error: "Missing file path" }, { status: 400 });
        }

        // Generate a signed URL that expires in 1 hour (3600 seconds)
        const { data, error } = await supabase.storage
            .from("portals")
            .createSignedUrl(filePath, 3600);

        if (error) throw error;

        return NextResponse.json({ signedUrl: data.signedUrl });
    } catch (error: any) {
        console.error("Signed URL API error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
