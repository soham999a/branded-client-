import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// Use service role key for storage bypass if needed, or stick to RLS
// For MVP, we'll assume the client-side sends the auth token

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;
        const clientId = formData.get("clientId") as string;
        const freelancerId = formData.get("freelancerId") as string;

        if (!file || !clientId || !freelancerId) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const filename = `${Date.now()}-${file.name}`;
        const filePath = `freelancers/${freelancerId}/clients/${clientId}/${filename}`;

        // 1. Upload to Supabase Storage
        const { data: storageData, error: storageError } = await supabase.storage
            .from("portals")
            .upload(filePath, file);

        if (storageError) throw storageError;

        // 2. Save metadata to files table
        const { error: dbError } = await supabase
            .from("files")
            .insert([{
                client_id: clientId,
                freelancer_id: freelancerId,
                filename: file.name,
                url: filePath,
                mime: file.type,
                size: file.size
            }]);

        if (dbError) throw dbError;

        return NextResponse.json({ success: true, path: filePath });
    } catch (error: any) {
        console.error("Upload API error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
