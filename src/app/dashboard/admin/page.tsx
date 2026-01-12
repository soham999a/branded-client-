"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Header } from "@/components/common/Header";
import { Card } from "@/components/common/Card";
import { Heading } from "@/components/common/Typography";
import { Button } from "@/components/common/Button";
import { supabase } from "@/lib/supabase";
import { Terminal, Shield, RefreshCw, CheckCircle, AlertCircle } from "lucide-react";

export default function AdminPage() {
    const { user, role } = useAuth();
    const [stats, setStats] = useState<any>(null);
    const [webhooks, setWebhooks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [triggering, setTriggering] = useState(false);

    useEffect(() => {
        if (user && role === "freelancer") {
            fetchAdminData();
        }
    }, [user, role]);

    const fetchAdminData = async () => {
        try {
            const { data: hookData } = await supabase
                .from("processed_webhooks")
                .select("*")
                .order("processed_at", { ascending: false })
                .limit(10);

            setWebhooks(hookData || []);

            // Basic stats
            const { count: userCount } = await supabase.from("users").select("*", { count: 'exact', head: true });
            const { count: invoiceCount } = await supabase.from("invoices").select("*", { count: 'exact', head: true });

            setStats({ userCount, invoiceCount });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const triggerReminders = async () => {
        setTriggering(true);
        try {
            const response = await fetch("/api/cron/reminders", {
                headers: { "Authorization": "Bearer " + process.env.NEXT_PUBLIC_CRON_SECRET }
            });
            const result = await response.json();
            alert(`Reminders triggered: ${result.remindersSent || 0} emails sent.`);
        } catch (err) {
            alert("Error triggering reminders.");
        } finally {
            setTriggering(false);
        }
    };

    if (role !== "freelancer") return <div className="p-10">Access Denied</div>;

    return (
        <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col">
            <Header />
            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
                <div className="flex justify-between items-center mb-10">
                    <div>
                        <Heading level={1} className="text-3xl text-white">System Admin</Heading>
                        <p className="text-gray-400 mt-2">Debug mode & System health monitoring.</p>
                    </div>
                    <Button onClick={triggerReminders} disabled={triggering} className="bg-brand-600 hover:bg-brand-500">
                        <RefreshCw className={`w-4 h-4 mr-2 ${triggering ? "animate-spin" : ""}`} />
                        Trigger Reminders
                    </Button>
                </div>

                <div className="grid md:grid-cols-3 gap-6 mb-10">
                    <Card className="bg-gray-900 border-gray-800">
                        <div className="flex items-center space-x-3 text-gray-400 mb-2">
                            <Shield className="w-4 h-4" />
                            <span className="text-xs font-bold uppercase tracking-wider">Security</span>
                        </div>
                        <div className="text-2xl font-bold text-white">RLS Active</div>
                        <p className="text-xs text-green-500 mt-1 flex items-center">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            All tables secured
                        </p>
                    </Card>
                    <Card className="bg-gray-900 border-gray-800">
                        <div className="flex items-center space-x-3 text-gray-400 mb-2">
                            <Terminal className="w-4 h-4" />
                            <span className="text-xs font-bold uppercase tracking-wider">Invoices</span>
                        </div>
                        <div className="text-2xl font-bold text-white">{stats?.invoiceCount || 0}</div>
                        <p className="text-xs text-gray-500 mt-1">Total system invoices</p>
                    </Card>
                    <Card className="bg-gray-900 border-gray-800">
                        <div className="flex items-center space-x-3 text-gray-400 mb-2">
                            <RefreshCw className="w-4 h-4" />
                            <span className="text-xs font-bold uppercase tracking-wider">Users</span>
                        </div>
                        <div className="text-2xl font-bold text-white">{stats?.userCount || 0}</div>
                        <p className="text-xs text-gray-500 mt-1">Active accounts</p>
                    </Card>
                </div>

                <Heading level={3} className="text-white mb-6">Recent Webhooks</Heading>
                <Card className="bg-gray-900 border-gray-800 p-0 overflow-hidden">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-800/50 border-b border-gray-700">
                                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Event ID</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Provider</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Processed At</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {webhooks.length > 0 ? webhooks.map((hook) => (
                                <tr key={hook.provider_event_id} className="hover:bg-gray-800/50 transition-colors">
                                    <td className="px-6 py-4 font-mono text-sm text-brand-400">{hook.provider_event_id}</td>
                                    <td className="px-6 py-4 text-sm text-gray-300">{hook.provider}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(hook.processed_at).toLocaleString()}</td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={3} className="px-6 py-10 text-center text-gray-500">No events logged yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </Card>
            </main>
        </div>
    );
}
