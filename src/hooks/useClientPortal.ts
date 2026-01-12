"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

export function useClientPortal(clientId: string) {
    const { user, loading: authLoading } = useAuth();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!authLoading && clientId) {
            fetchPortalData();
        }
    }, [clientId, authLoading, user]);

    const fetchPortalData = async () => {
        setLoading(true);
        try {
            // Fetch client details, files, and invoices
            const { data: clientData, error: clientError } = await supabase
                .from("clients")
                .select("*, freelancers(*)")
                .eq("id", clientId)
                .single();

            if (clientError) throw clientError;

            const { data: filesData } = await supabase
                .from("files")
                .select("*")
                .eq("client_id", clientId)
                .order("uploaded_at", { ascending: false });

            const { data: invoicesData } = await supabase
                .from("invoices")
                .select("*")
                .eq("client_id", clientId)
                .order("created_at", { ascending: false });

            setData({
                client: clientData,
                freelancer: clientData.freelancers,
                files: filesData || [],
                invoices: invoicesData || [],
            });
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return { data, loading, error, refresh: fetchPortalData };
}
