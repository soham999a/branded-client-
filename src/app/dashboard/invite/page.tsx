"use client";

import { useState } from "react";
import { Header } from "@/components/common/Header";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { Heading } from "@/components/common/Typography";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

export default function InviteClientPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            if (!user) throw new Error("You must be logged in to invite clients.");

            const response = await fetch("/api/invite", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email, // Client email
                    name,  // Client name
                    userId: user.uid,
                    userEmail: user.email,
                    userDisplayName: user.displayName || "Freelancer"
                }),
            });

            const result = await response.json();

            if (result.error) throw new Error(result.error);

            router.push("/dashboard");
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Header />
            <main className="flex-grow max-w-2xl mx-auto px-4 py-16 w-full">
                <Link href="/dashboard" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-900 mb-8 transition-colors">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Dashboard
                </Link>

                <Card>
                    <div className="mb-8">
                        <Heading level={2}>Invite a new client</Heading>
                        <p className="text-gray-500 mt-2">
                            We'll send them an email with a unique link to access their branded portal.
                        </p>
                    </div>

                    <form onSubmit={handleInvite} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Client Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all shadow-sm"
                                placeholder="Acme Corp"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Client Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all shadow-sm"
                                placeholder="contact@acme.com"
                                required
                            />
                        </div>

                        {error && <p className="text-red-500 text-sm">{error}</p>}

                        <Button type="submit" className="w-full py-4" disabled={loading}>
                            {loading ? (
                                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending Invitation...</>
                            ) : "Send Portal Invite"}
                        </Button>
                    </form>
                </Card>
            </main>
        </div>
    );
}
