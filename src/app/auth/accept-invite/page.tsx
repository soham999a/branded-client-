"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Header } from "@/components/common/Header";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { Heading } from "@/components/common/Typography";
import { supabase } from "@/lib/supabase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function AcceptInvitePage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get("token");

    const [inviteData, setInviteData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const validateToken = async () => {
            try {
                const { data, error: sbError } = await supabase
                    .from("invites")
                    .select("*, freelancers(brand_name)")
                    .eq("token", token)
                    .eq("status", "pending")
                    .single();

                if (sbError || !data) throw new Error("Invalid or expired invitation.");

                if (new Date(data.expires_at) < new Date()) {
                    throw new Error("Invitation has expired.");
                }

                setInviteData(data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            validateToken();
        } else {
            setLoading(false);
            setError("No invite token found.");
        }
    }, [token]);

    const handleAccept = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError("");

        try {
            // 1. Create user in Firebase
            const userCredential = await createUserWithEmailAndPassword(auth, inviteData.email, password);
            const user = userCredential.user;

            // 2. Update Supabase users table (trigger should handle role usually, but we do it manually)
            const { error: userError } = await supabase.from("users").insert([
                { id: user.uid, email: inviteData.email, name: inviteData.name, role: "client" }
            ]);

            if (userError) throw userError;

            // 3. Link client record to this user_id and set status to active
            const { error: clientError } = await supabase
                .from("clients")
                .update({ user_id: user.uid, status: "active" })
                .eq("id", inviteData.client_id);

            if (clientError) throw clientError;

            // 4. Mark invite as accepted
            await supabase
                .from("invites")
                .update({ status: "accepted" })
                .eq("token", token);

            router.push(`/client/${inviteData.client_id}`);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col">
                <Header />
                <div className="flex-grow flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col">
                <Header />
                <div className="flex-grow flex items-center justify-center p-4">
                    <Card className="max-w-md w-full text-center">
                        <Heading level={2} className="text-red-500 mb-4">Invitation Error</Heading>
                        <p className="text-gray-600 mb-8">{error}</p>
                        <Button onClick={() => router.push("/")} variant="outline">Back to Home</Button>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Header />
            <div className="flex-grow flex items-center justify-center p-4">
                <Card className="max-w-md w-full">
                    <div className="text-center mb-8">
                        <Heading level={2}>Accept Invitation</Heading>
                        <p className="text-gray-600 mt-2">
                            Join <strong>{inviteData.freelancers.brand_name}</strong>'s portal.
                            Set a password for your account.
                        </p>
                    </div>

                    <form onSubmit={handleAccept} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input
                                type="email"
                                value={inviteData.email}
                                disabled
                                className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Create Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                                placeholder="••••••••"
                                required
                                minLength={6}
                            />
                        </div>

                        {error && <p className="text-red-500 text-sm">{error}</p>}

                        <Button type="submit" className="w-full py-4" disabled={submitting}>
                            {submitting ? "Setting up account..." : "Accept Invitation"}
                        </Button>
                    </form>
                </Card>
            </div>
        </div>
    );
}
