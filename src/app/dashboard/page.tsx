"use client";

import { useAuth } from "@/context/AuthContext";
import { Header } from "@/components/common/Header";
import { StatCard } from "@/components/freelancer/StatCard";
import { Card } from "@/components/common/Card";
import { Heading } from "@/components/common/Typography";
import { Button } from "@/components/common/Button";
import {
    Users,
    FileText,
    DollarSign,
    Plus,
    ArrowUpRight,
    Clock,
    ArrowRight,
    CheckCircle,
    LayoutDashboard,
    Shield,
    Search,
    MoreHorizontal
} from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import { CreateInvoiceModal } from "@/components/freelancer/CreateInvoiceModal";
import { FileUpload } from "@/components/freelancer/FileUpload";
import { Skeleton, StatCardSkeleton, TableRowSkeleton } from "@/components/common/Skeleton";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
    const { user, loading, role } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState({
        totalClients: 0,
        activeInvoices: 0,
        totalRevenue: "$0.00",
    });
    const [clients, setClients] = useState<any[]>([]);
    const [freelancerData, setFreelancerData] = useState<any>(null);
    const [isFetching, setIsFetching] = useState(false);

    // UI State
    const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
    const [uploadingForClient, setUploadingForClient] = useState<string | null>(null);

    useEffect(() => {
        if (!loading && !user) {
            router.push("/auth");
        }

        if (user && role === "freelancer") {
            fetchDashboardData();
        }
    }, [user, loading, role]);

    const fetchDashboardData = async () => {
        if (!user) return;
        setIsFetching(true);
        try {
            // Get freelancer profile
            const { data: freelancer } = await supabase
                .from("freelancers")
                .select("*")
                .eq("user_id", user?.uid)
                .single();

            if (freelancer) {
                setFreelancerData(freelancer);
                // Fetch clients
                const { data: clientsData } = await supabase
                    .from("clients")
                    .select("*")
                    .eq("freelancer_id", freelancer.id)
                    .order("created_at", { ascending: false });

                // Fetch invoices for stats
                const { data: invoicesData } = await supabase
                    .from("invoices")
                    .select("amount_cents, status")
                    .eq("freelancer_id", freelancer.id);

                const paidTotal = invoicesData
                    ?.filter(inv => inv.status === "paid")
                    .reduce((acc, inv) => acc + inv.amount_cents, 0) || 0;

                setClients(clientsData || []);
                setStats({
                    totalClients: clientsData?.length || 0,
                    activeInvoices: invoicesData?.filter(inv => inv.status === "sent" || inv.status === "overdue").length || 0,
                    totalRevenue: `$${(paidTotal / 100).toFixed(2)}`,
                });
            }
        } catch (error) {
            console.error("Error fetching dashboard data:", error);
        } finally {
            setIsFetching(false);
        }
    };


    // Initial auth check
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

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans selection:bg-brand-100 selection:text-brand-900 overflow-x-hidden">
            <Header />

            <main className="flex-grow max-w-[1280px] mx-auto px-6 sm:px-8 lg:px-12 py-12 md:py-20 w-full animate-in fade-in duration-700">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 md:gap-10 mb-12 md:mb-16 px-2">
                    <div className="text-center md:text-left">
                        {isFetching ? (
                            <div className="space-y-3 flex flex-col items-center md:items-start">
                                <Skeleton className="h-10 w-64" />
                                <Skeleton className="h-4 w-48" />
                            </div>
                        ) : (
                            <>
                                <Heading level={1} className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-tight">
                                    Welcome back, {freelancerData?.name?.split(' ')[0] || 'Freelancer'} 👋
                                </Heading>
                                <p className="text-gray-500 mt-3 md:mt-4 text-lg md:text-xl font-medium max-w-md leading-relaxed">Let’s get your clients paid.</p>
                            </>
                        )}
                    </div>
                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
                        <Button
                            variant="outline"
                            onClick={() => setIsInvoiceModalOpen(true)}
                            className="flex items-center justify-center space-x-2 h-14 px-8 border-gray-200 text-gray-600 hover:text-gray-900 transition-all rounded-2xl bg-white shadow-sm hover:shadow-md w-full sm:w-auto"
                        >
                            <FileText className="w-5 h-5" />
                            <span className="font-bold">New Invoice</span>
                        </Button>
                        <Link href="/dashboard/invite" className="w-full sm:w-auto">
                            <Button className="flex items-center justify-center space-x-2 h-14 px-8 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl shadow-xl shadow-brand-500/20 border-none transition-all hover:scale-[1.02] active:scale-[0.98] w-full sm:w-auto">
                                <Plus className="w-5 h-5" />
                                <span className="font-bold">Invite Client</span>
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid md:grid-cols-3 gap-8 mb-12">
                    {isFetching ? (
                        <>
                            <StatCardSkeleton />
                            <StatCardSkeleton />
                            <StatCardSkeleton />
                        </>
                    ) : (
                        <>
                            <StatCard
                                label="Active Clients"
                                value={stats.totalClients}
                                icon={<Users className="w-5 h-5" />}
                                description={stats.totalClients === 0 ? "Start by adding clients" : "Clients currently in your portal"}
                                action={stats.totalClients === 0 && (
                                    <Link href="/dashboard/invite">
                                        <span className="text-xs font-bold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg transition-colors cursor-pointer inline-flex items-center">
                                            + Add <span className="hidden sm:inline ml-1">First</span>
                                        </span>
                                    </Link>
                                )}
                            />
                            <StatCard
                                label="Pending Invoices"
                                value={stats.activeInvoices}
                                icon={<FileText className="w-5 h-5" />}
                                description="Invoices waiting for payment"
                                warning={stats.activeInvoices > 0}
                            />
                            <StatCard
                                label="Total Revenue"
                                value={stats.totalRevenue}
                                icon={<DollarSign className="w-5 h-5" />}
                                trend={stats.totalRevenue !== "$0.00" ? { value: "+12.5%", positive: true } : undefined}
                            />
                        </>
                    )}
                </div>

                {/* Next Steps / Onboarding Panel */}
                {(clients.length === 0 || stats.activeInvoices === 0) && (
                    <div className="mb-20">
                        <div className="flex items-center justify-between mb-8 px-2">
                            <Heading level={3} className="text-2xl font-black text-gray-900 flex items-center gap-3">
                                <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
                                    <LayoutDashboard className="w-5 h-5 text-brand-600" />
                                </div>
                                Your Setup Progress
                            </Heading>
                            <div className="hidden md:flex items-center gap-2">
                                <span className="text-xs font-black text-gray-400 uppercase tracking-widest">
                                    {Math.round(((clients.length > 0 ? 2 : 0) + (stats.activeInvoices > 0 ? 1 : 0)) / 3 * 100)}% Complete
                                </span>
                                <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-brand-500 transition-all duration-1000 ease-out"
                                        style={{ width: `${((clients.length > 0 ? 2 : 0) + (stats.activeInvoices > 0 ? 1 : 0)) / 3 * 100}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            {[
                                {
                                    title: "Invite a Client",
                                    desc: "Create a dedicated portal for your client.",
                                    icon: <Users className="w-6 h-6" />,
                                    bg: "bg-brand-500",
                                    done: clients.length > 0,
                                    link: "/dashboard/invite",
                                    step: "01"
                                },
                                {
                                    title: "Upload Usage",
                                    desc: "Share files securely with your new client.",
                                    icon: <ArrowUpRight className="w-6 h-6" />,
                                    bg: "bg-blue-500",
                                    done: clients.length > 0,
                                    link: clients.length > 0 ? "#" : "/dashboard/invite",
                                    step: "02"
                                },
                                {
                                    title: "Get Paid",
                                    desc: "Create and send your first professional invoice.",
                                    icon: <DollarSign className="w-6 h-6" />,
                                    bg: "bg-emerald-500",
                                    done: stats.activeInvoices > 0,
                                    link: "#",
                                    action: () => setIsInvoiceModalOpen(true),
                                    step: "03"
                                }
                            ].map((step, i) => (
                                <div key={i}
                                    onClick={() => step.action ? step.action() : null}
                                    className={cn(
                                        "relative bg-white p-8 rounded-[2rem] border transition-all duration-300 group cursor-pointer flex flex-col items-start",
                                        step.done
                                            ? "border-emerald-100 bg-emerald-50/20 shadow-sm"
                                            : "border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/50 hover:-translate-y-1"
                                    )}
                                >
                                    <div className="flex justify-between items-start w-full mb-8">
                                        <div className={cn(
                                            "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-sm",
                                            step.done
                                                ? "bg-emerald-500 text-white"
                                                : "bg-gray-50 text-gray-400 group-hover:bg-brand-500 group-hover:text-white group-hover:scale-110"
                                        )}>
                                            {step.done ? <CheckCircle className="w-6 h-6" /> : step.icon}
                                        </div>
                                        <span className={cn(
                                            "text-2xl font-black italic opacity-10",
                                            step.done ? "text-emerald-500" : "text-gray-900"
                                        )}>
                                            {step.step}
                                        </span>
                                    </div>

                                    <div className="mt-auto">
                                        <h4 className={cn(
                                            "font-black text-xl mb-2 tracking-tight",
                                            step.done ? "text-emerald-900" : "text-gray-900"
                                        )}>
                                            {step.title}
                                        </h4>
                                        <p className={cn(
                                            "text-sm font-medium leading-relaxed",
                                            step.done ? "text-emerald-700/70" : "text-gray-500"
                                        )}>
                                            {step.desc}
                                        </p>
                                    </div>

                                    {!step.done && step.link && step.link !== "#" && (
                                        <Link href={step.link} className="absolute inset-0" />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Clients List */}
                <div className="space-y-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
                        <Heading level={3} className="text-2xl font-black text-gray-900 flex items-center gap-3">
                            <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
                                <Users className="w-5 h-5 text-brand-600" />
                            </div>
                            Recent Clients
                        </Heading>
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-brand-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search clients..."
                                className="pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl text-sm font-medium focus:ring-4 focus:ring-brand-500/5 focus:border-brand-500 outline-none shadow-sm transition-all w-full md:w-80 group-hover:border-gray-200"
                            />
                        </div>
                    </div>

                    <div className="bg-white rounded-[2rem] md:rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                        {isFetching ? (
                            <div className="p-8 space-y-4">
                                <TableRowSkeleton />
                                <TableRowSkeleton />
                                <TableRowSkeleton />
                            </div>
                        ) : clients.length > 0 ? (
                            <>
                                {/* Mobile Card View */}
                                <div className="block md:hidden divide-y divide-gray-50">
                                    {clients.map((client) => (
                                        <div key={client.id} className="p-6 space-y-6">
                                            <div className="flex items-center gap-4">
                                                <div className="relative">
                                                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-600 flex items-center justify-center text-white font-black text-lg">
                                                        {client.name.charAt(0)}
                                                    </div>
                                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center shadow-sm">
                                                        <div className={cn("w-2 h-2 rounded-full", client.status === "active" ? "bg-emerald-500" : "bg-amber-500")} />
                                                    </div>
                                                </div>
                                                <div className="flex-grow overflow-hidden">
                                                    <div className="font-black text-gray-900 truncate">{client.name}</div>
                                                    <div className="text-xs font-medium text-gray-400 truncate lowercase">{client.email}</div>
                                                </div>
                                                <div className={cn(
                                                    "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border whitespace-nowrap",
                                                    client.status === "active"
                                                        ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                                                        : "bg-amber-50 text-amber-700 border-amber-100"
                                                )}>
                                                    {client.status}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => setUploadingForClient(uploadingForClient === client.id ? null : client.id)}
                                                    className={cn(
                                                        "flex-grow h-12 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                                                        uploadingForClient === client.id
                                                            ? "bg-rose-50 text-rose-600 border border-rose-100"
                                                            : "bg-gray-50 text-gray-500 border border-transparent"
                                                    )}
                                                >
                                                    {uploadingForClient === client.id ? "Cancel" : "Upload File"}
                                                </button>
                                                <Link
                                                    href={`/client/${client.id}`}
                                                    target="_blank"
                                                    className="flex-grow h-12 rounded-xl text-xs font-black uppercase tracking-widest bg-gray-900 text-white flex items-center justify-center gap-2 shadow-lg shadow-gray-900/10"
                                                >
                                                    Portal <ArrowRight className="w-3 h-3" />
                                                </Link>
                                            </div>

                                            {uploadingForClient === client.id && (
                                                <div className="pt-4 border-t border-gray-50 animate-in slide-in-from-top-2">
                                                    <FileUpload
                                                        clientId={client.id}
                                                        freelancerId={freelancerData.id}
                                                        onUploadComplete={() => {
                                                            setTimeout(() => setUploadingForClient(null), 2000);
                                                        }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {/* Desktop Table View */}
                                <div className="hidden md:block overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-gray-50/50">
                                                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Client Details</th>
                                                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Status</th>
                                                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Quick Actions</th>
                                                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {clients.map((client) => (
                                                <React.Fragment key={client.id}>
                                                    <tr className="hover:bg-gray-50/80 transition-all duration-200 group">
                                                        <td className="px-8 py-7">
                                                            <div className="flex items-center gap-4">
                                                                <div className="relative">
                                                                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-brand-500/20 transform group-hover:scale-110 transition-transform">
                                                                        {client.name.charAt(0)}
                                                                    </div>
                                                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center shadow-sm">
                                                                        <div className={cn("w-2 h-2 rounded-full", client.status === "active" ? "bg-emerald-500" : "bg-amber-500")} />
                                                                    </div>
                                                                </div>
                                                                <div>
                                                                    <div className="font-black text-gray-900 leading-tight mb-1">{client.name}</div>
                                                                    <div className="text-sm font-medium text-gray-400 lowercase">{client.email}</div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-7">
                                                            <span className={cn(
                                                                "inline-flex items-center px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider border shadow-sm",
                                                                client.status === "active"
                                                                    ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                                                                    : "bg-amber-50 text-amber-700 border-amber-100"
                                                            )}>
                                                                <div className={cn("w-1.5 h-1.5 rounded-full mr-2", client.status === "active" ? "bg-emerald-500" : "bg-amber-500")} />
                                                                {client.status}
                                                            </span>
                                                        </td>
                                                        <td className="px-8 py-7">
                                                            <div className="flex items-center space-x-3">
                                                                <button
                                                                    onClick={() => setUploadingForClient(uploadingForClient === client.id ? null : client.id)}
                                                                    className={cn(
                                                                        "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                                                                        uploadingForClient === client.id
                                                                            ? "bg-rose-50 text-rose-600 border border-rose-100"
                                                                            : "bg-gray-50 text-gray-500 hover:bg-brand-50 hover:text-brand-600 border border-transparent hover:border-brand-100"
                                                                    )}
                                                                >
                                                                    {uploadingForClient === client.id ? "Cancel" : "Upload"}
                                                                </button>
                                                                <Link
                                                                    href={`/client/${client.id}`}
                                                                    target="_blank"
                                                                    className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-gray-900 text-white hover:bg-black transition-all flex items-center gap-2 shadow-lg shadow-gray-900/10 hover:shadow-gray-900/20 transform hover:-translate-y-0.5 active:translate-y-0"
                                                                >
                                                                    Portal <ArrowRight className="w-3 h-3" />
                                                                </Link>
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-7 text-right">
                                                            <button className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-300 hover:text-brand-600 hover:bg-brand-50 transition-all">
                                                                <MoreHorizontal className="w-5 h-5" />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                    {uploadingForClient === client.id && (
                                                        <tr className="bg-gray-50/30 animate-in slide-in-from-top-2 duration-300">
                                                            <td colSpan={4} className="px-8 py-8">
                                                                <div className="max-w-xl mx-auto bg-white rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-100 p-8">
                                                                    <div className="mb-6">
                                                                        <Heading level={3} className="text-xl font-black text-gray-900 mb-2">Upload Files</Heading>
                                                                        <p className="text-sm font-medium text-gray-500">Share secure documents with {client.name}.</p>
                                                                    </div>
                                                                    <FileUpload
                                                                        clientId={client.id}
                                                                        freelancerId={freelancerData.id}
                                                                        onUploadComplete={() => {
                                                                            setTimeout(() => setUploadingForClient(null), 2000);
                                                                        }}
                                                                    />
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </React.Fragment>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        ) : (
                            <div className="py-24 px-8 text-center bg-gray-50/20">
                                <div className="max-w-md mx-auto">
                                    <div className="w-24 h-24 bg-white rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-100 flex items-center justify-center mx-auto mb-8 transform -rotate-3 transition-transform hover:rotate-0 duration-500">
                                        <Shield className="w-12 h-12 text-brand-500" />
                                    </div>
                                    <Heading level={3} className="text-2xl font-black text-gray-900 mb-4 tracking-tight">Your client workspace is ready</Heading>
                                    <p className="text-gray-500 mb-10 text-lg font-medium leading-relaxed opacity-70">
                                        Invite your first client to start sharing secure files and sending professional invoices in one branded place.
                                    </p>
                                    <Link href="/dashboard/invite">
                                        <Button size="lg" className="h-16 px-10 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl shadow-xl shadow-brand-500/20 border-none transition-all hover:scale-[1.05] font-black tracking-wide uppercase text-xs">
                                            👉 Invite Your First Client
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <CreateInvoiceModal
                isOpen={isInvoiceModalOpen}
                onClose={() => setIsInvoiceModalOpen(false)}
                clients={clients}
                freelancerId={freelancerData?.id}
                onSuccess={() => {
                    fetchDashboardData();
                }}
            />
        </div>
    );
}
