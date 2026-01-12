"use client";

import { useClientPortal } from "@/hooks/useClientPortal";
import { Header } from "@/components/common/Header";
import { Card } from "@/components/common/Card";
import { Heading } from "@/components/common/Typography";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/context/AuthContext";
import {
    FileIcon,
    Download,
    CreditCard,
    Clock,
    CheckCircle2,
    AlertCircle
} from "lucide-react";
import { useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { BackgroundAnimation } from "@/components/common/BackgroundAnimation";

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export default function ClientPortalPage({ params }: { params: { id: string } }) {
    const { data, loading, error } = useClientPortal(params.id);
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<"files" | "invoices">("files");

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex flex-col">
                <Header />
                <div className="flex-grow flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col">
                <Header />
                <div className="flex-grow flex items-center justify-center p-4">
                    <Card className="max-w-md w-full text-center">
                        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                        <Heading level={2}>Access Denied</Heading>
                        <p className="text-gray-600 mt-2 mb-8">You don't have permission to view this portal or it doesn't exist.</p>
                        <Button variant="outline" onClick={() => window.location.href = "/"}>Back to Home</Button>
                    </Card>
                </div>
            </div>
        );
    }

    const handleDownload = async (filePath: string, filename: string) => {
        try {
            const response = await fetch("/api/files/signed-url", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ filePath }),
            });
            const { signedUrl, error } = await response.json();
            if (error) throw new Error(error);

            // Trigger download
            const link = document.createElement("a");
            link.href = signedUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (err: any) {
            console.error("Download error:", err);
            alert("Could not download file. Please try again.");
        }
    };

    return (
        <div className="min-h-screen bg-white flex flex-col relative overflow-hidden">
            <BackgroundAnimation
                src="/animations/trust.mp4"
                opacity={0.03}
                overlayClassName="bg-white/95"
                containerClassName="fixed inset-0 w-full h-full pointer-events-none"
                fallbackColor="bg-white"
            />

            <div className="relative z-20 flex flex-col min-h-screen">
                {/* Branded Header */}
                <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 py-4 md:py-6 sticky top-0 z-40">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
                        <div className="flex items-center space-x-3 md:space-x-4">
                            <div className="w-10 h-10 md:w-12 md:h-12 bg-white rounded-xl md:rounded-2xl flex items-center justify-center shadow-sm border border-gray-100 overflow-hidden">
                                {data.freelancer.logo_url ? (
                                    <img src={data.freelancer.logo_url} alt={data.freelancer.brand_name} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-lg md:text-xl font-black text-brand-600 uppercase">{data.freelancer.brand_name[0]}</span>
                                )}
                            </div>
                            <div className="overflow-hidden">
                                <Heading level={2} className="text-base md:text-xl font-black truncate max-w-[150px] sm:max-w-none">{data.freelancer.brand_name}</Heading>
                                <p className="text-[10px] md:text-xs text-gray-500 font-medium truncate uppercase tracking-wider">Client Portal • {data.client.name.split(' ')[0]}</p>
                            </div>
                        </div>
                        <Button variant="outline" size="sm" className="hidden sm:flex items-center border-gray-200 font-bold h-10 px-5 rounded-xl">
                            Contact {data.freelancer.brand_name.split(' ')[0]}
                        </Button>
                    </div>
                </header>

                <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16 w-full">
                    {/* Welcome Section */}
                    <div className="mb-10 md:mb-12 text-center md:text-left">
                        <Heading level={1} className="text-2xl sm:text-3xl md:text-4xl font-black mb-3 tracking-tight">Welcome back, {data.client.name.split(' ')[0]}!</Heading>
                        <p className="text-gray-500 text-base md:text-lg font-medium leading-relaxed">Access your secure files and settle invoices in one place.</p>
                    </div>

                    {/* Tabs */}
                    <div className="flex space-x-6 md:space-x-10 border-b border-gray-100 mb-8 md:mb-12 overflow-x-auto no-scrollbar">
                        <button
                            onClick={() => setActiveTab("files")}
                            className={cn(
                                "pb-4 text-sm md:text-base font-black transition-all relative px-2 whitespace-nowrap",
                                activeTab === "files" ? "text-brand-600" : "text-gray-400 hover:text-gray-600"
                            )}
                        >
                            Files & Documents
                            {activeTab === "files" && <div className="absolute bottom-0 left-0 w-full h-1 bg-brand-600 rounded-full" />}
                        </button>
                        <button
                            onClick={() => setActiveTab("invoices")}
                            className={cn(
                                "pb-4 text-sm md:text-base font-black transition-all relative px-2 whitespace-nowrap",
                                activeTab === "invoices" ? "text-brand-600" : "text-gray-400 hover:text-gray-600"
                            )}
                        >
                            Invoices & Payments
                            {activeTab === "invoices" && <div className="absolute bottom-0 left-0 w-full h-1 bg-brand-600 rounded-full" />}
                        </button>
                    </div>

                    {/* Content */}
                    <div className="relative z-10">
                        {activeTab === "files" ? (
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                                {data.files.length > 0 ? (
                                    data.files.map((file: any) => (
                                        <Card key={file.id} className="group hover:shadow-premium-lg transition-all border-gray-100 bg-white/60 backdrop-blur-sm p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem]">
                                            <div className="flex items-start justify-between mb-6">
                                                <div className="p-4 bg-brand-50 rounded-2xl group-hover:bg-brand-600 group-hover:text-white transition-all duration-300">
                                                    <FileIcon className="w-6 h-6 md:w-7 md:h-7" />
                                                </div>
                                                <button
                                                    onClick={() => handleDownload(file.url, file.filename)}
                                                    className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:text-brand-600 hover:bg-brand-50 transition-all active:scale-95"
                                                    aria-label="Download"
                                                >
                                                    <Download className="w-5 h-5" />
                                                </button>
                                            </div>
                                            <h4 className="font-black text-gray-900 truncate mb-1 text-lg">{file.filename}</h4>
                                            <p className="text-xs text-gray-400 mb-8 font-bold uppercase tracking-widest">
                                                {(file.size / 1024 / 1024).toFixed(2)} MB • {new Date(file.uploaded_at).toLocaleDateString()}
                                            </p>
                                            <Button
                                                variant="outline"
                                                className="w-full h-12 md:h-14 font-black rounded-xl md:rounded-2xl border-gray-100 bg-white hover:bg-brand-50 hover:text-brand-600 hover:border-brand-100 transition-all active:scale-[0.98]"
                                                onClick={() => handleDownload(file.url, file.filename)}
                                            >
                                                View File
                                            </Button>
                                        </Card>
                                    ))
                                ) : (
                                    <div className="col-span-full py-20 md:py-32 text-center bg-gray-50/30 rounded-[2.5rem] border border-dashed border-gray-200 flex flex-col items-center">
                                        <div className="w-16 h-16 md:w-20 md:h-20 bg-white rounded-3xl flex items-center justify-center shadow-sm mb-6">
                                            <FileIcon className="w-8 h-8 md:w-10 md:h-10 text-gray-200" />
                                        </div>
                                        <p className="text-gray-900 font-black text-xl mb-2">No files shared yet</p>
                                        <p className="text-gray-400 font-medium max-w-xs mx-auto">Your freelancer will upload important documents here for you to access securely.</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-4 md:space-y-6">
                                {data.invoices.length > 0 ? (
                                    data.invoices.map((invoice: any) => (
                                        <Card key={invoice.id} className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 md:p-8 border-gray-100 bg-white/60 backdrop-blur-sm rounded-[2rem] md:rounded-[2.5rem] hover:shadow-premium-lg transition-all">
                                            <div className="flex items-center space-x-5 md:space-x-6">
                                                <div className={cn(
                                                    "w-12 h-12 md:w-16 md:h-16 rounded-2xl flex items-center justify-center flex-shrink-0",
                                                    invoice.status === "paid" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                                                )}>
                                                    {invoice.status === "paid" ? <CheckCircle2 className="w-6 h-6 md:w-8 md:h-8" /> : <Clock className="w-6 h-6 md:w-8 md:h-8" />}
                                                </div>
                                                <div>
                                                    <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.2em] text-gray-400 mb-1">Invoice • #{invoice.id.slice(0, 8)}</p>
                                                    <h4 className="font-black text-gray-900 text-lg md:text-xl leading-none">{new Date(invoice.due_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</h4>
                                                </div>
                                            </div>

                                            <div className="flex flex-row md:flex-row items-center justify-between md:justify-end gap-6 md:gap-10 border-t md:border-t-0 pt-6 md:pt-0 border-gray-50">
                                                <div className="text-left md:text-right">
                                                    <div className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight leading-none mb-1">${(invoice.amount_cents / 100).toLocaleString()}</div>
                                                    <div className={cn(
                                                        "text-[10px] font-black uppercase tracking-[0.2em]",
                                                        invoice.status === "paid" ? "text-emerald-600" : "text-amber-600"
                                                    )}>
                                                        {invoice.status}
                                                    </div>
                                                </div>
                                                {invoice.status !== "paid" ? (
                                                    <Button size="lg" className="flex items-center space-x-2 px-8 h-12 md:h-14 font-black rounded-xl md:rounded-2xl bg-brand-600 text-white shadow-xl shadow-brand-500/20 active:scale-[0.98] transition-all">
                                                        <CreditCard className="w-5 h-5" />
                                                        <span>Pay Now</span>
                                                    </Button>
                                                ) : (
                                                    <div className="flex items-center text-emerald-600 font-black text-sm uppercase tracking-widest bg-emerald-50 px-4 py-2 rounded-xl">
                                                        <CheckCircle2 className="w-4 h-4 mr-2" />
                                                        Paid
                                                    </div>
                                                )}
                                            </div>
                                        </Card>
                                    ))
                                ) : (
                                    <div className="py-20 md:py-32 text-center bg-gray-50/30 rounded-[2.5rem] border border-dashed border-gray-200 flex flex-col items-center">
                                        <div className="w-16 h-16 md:w-20 md:h-20 bg-white rounded-3xl flex items-center justify-center shadow-sm mb-6">
                                            <CreditCard className="w-8 h-8 md:w-10 md:h-10 text-gray-200" />
                                        </div>
                                        <p className="text-gray-900 font-black text-xl mb-2">No invoices found</p>
                                        <p className="text-gray-400 font-medium max-w-xs mx-auto">All your billing and payment history will appear here once issued.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
