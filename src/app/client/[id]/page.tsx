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
                <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 py-6 sticky top-0 z-30">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-gray-100">
                                {data.freelancer.logo_url ? (
                                    <img src={data.freelancer.logo_url} alt={data.freelancer.brand_name} className="w-full h-full object-cover rounded-2xl" />
                                ) : (
                                    <span className="text-xl font-bold text-brand-600">{data.freelancer.brand_name[0]}</span>
                                )}
                            </div>
                            <div>
                                <Heading level={2} className="text-xl font-bold">{data.freelancer.brand_name}</Heading>
                                <p className="text-xs text-gray-500 font-medium">Portal for {data.client.name}</p>
                            </div>
                        </div>
                        <Button variant="outline" size="sm" className="hidden sm:flex items-center border-gray-200">
                            Contact {data.freelancer.brand_name.split(' ')[0]}
                        </Button>
                    </div>
                </header>

                <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
                    {/* Welcome Section */}
                    <div className="mb-12">
                        <Heading level={1} className="text-3xl font-black mb-2">Welcome back, {data.client.name.split(' ')[0]}!</Heading>
                        <p className="text-gray-500 font-medium">Access your files and settle your invoices below.</p>
                    </div>

                    {/* Tabs */}
                    <div className="flex space-x-8 border-b border-gray-100 mb-10">
                        <button
                            onClick={() => setActiveTab("files")}
                            className={cn(
                                "pb-4 text-sm font-bold transition-all relative px-2",
                                activeTab === "files" ? "text-brand-600" : "text-gray-400 hover:text-gray-600"
                            )}
                        >
                            Files
                            {activeTab === "files" && <div className="absolute bottom-0 left-0 w-full h-1 bg-brand-600 rounded-full" />}
                        </button>
                        <button
                            onClick={() => setActiveTab("invoices")}
                            className={cn(
                                "pb-4 text-sm font-bold transition-all relative px-2",
                                activeTab === "invoices" ? "text-brand-600" : "text-gray-400 hover:text-gray-600"
                            )}
                        >
                            Invoices
                            {activeTab === "invoices" && <div className="absolute bottom-0 left-0 w-full h-1 bg-brand-600 rounded-full" />}
                        </button>
                    </div>

                    {/* Content */}
                    <div className="relative z-10">
                        {activeTab === "files" ? (
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                                {data.files.length > 0 ? (
                                    data.files.map((file: any) => (
                                        <Card key={file.id} className="group hover:shadow-premium-lg transition-all border-gray-100 bg-white/60 backdrop-blur-sm p-6 rounded-3xl">
                                            <div className="flex items-start justify-between mb-6">
                                                <div className="p-4 bg-brand-50 rounded-2xl group-hover:bg-brand-100 transition-colors">
                                                    <FileIcon className="w-7 h-7 text-brand-600" />
                                                </div>
                                                <button
                                                    onClick={() => handleDownload(file.url, file.filename)}
                                                    className="p-2 text-gray-400 hover:text-brand-600 transition-colors"
                                                >
                                                    <Download className="w-5 h-5" />
                                                </button>
                                            </div>
                                            <h4 className="font-bold text-gray-900 truncate mb-1 text-lg">{file.filename}</h4>
                                            <p className="text-xs text-gray-500 mb-6 font-medium">
                                                {(file.size / 1024 / 1024).toFixed(2)} MB • {new Date(file.uploaded_at).toLocaleDateString()}
                                            </p>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="w-full h-11 font-bold rounded-xl border-gray-100 group-hover:bg-brand-600 group-hover:text-white group-hover:border-brand-600 transition-all"
                                                onClick={() => handleDownload(file.url, file.filename)}
                                            >
                                                Download File
                                            </Button>
                                        </Card>
                                    ))
                                ) : (
                                    <div className="col-span-full py-24 text-center bg-gray-50/50 rounded-3xl border border-dashed border-gray-200">
                                        <FileIcon className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                                        <p className="text-gray-500 font-medium text-lg">No files shared yet.</p>
                                        <p className="text-gray-400 text-sm">Your freelancer will upload them here.</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {data.invoices.length > 0 ? (
                                    data.invoices.map((invoice: any) => (
                                        <Card key={invoice.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-8 border-gray-100 bg-white/60 backdrop-blur-sm rounded-3xl hover:shadow-premium transition-all">
                                            <div className="flex items-center space-x-6">
                                                <div className={cn(
                                                    "p-4 rounded-2xl flex-shrink-0",
                                                    invoice.status === "paid" ? "bg-green-50 text-green-600" : "bg-yellow-50 text-yellow-600"
                                                )}>
                                                    {invoice.status === "paid" ? <CheckCircle2 className="w-7 h-7" /> : <Clock className="w-7 h-7" />}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-gray-900 text-lg">Invoice #{invoice.id.slice(0, 8)}</h4>
                                                    <p className="text-sm text-gray-500 font-medium">Due {new Date(invoice.due_date).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-8">
                                                <div className="text-right">
                                                    <div className="text-2xl font-black text-gray-900 tracking-tight">${(invoice.amount_cents / 100).toFixed(2)}</div>
                                                    <div className={cn(
                                                        "text-xs font-bold uppercase tracking-widest",
                                                        invoice.status === "paid" ? "text-green-600" : "text-yellow-600"
                                                    )}>
                                                        {invoice.status}
                                                    </div>
                                                </div>
                                                {invoice.status !== "paid" && (
                                                    <Button size="lg" className="flex items-center space-x-2 px-8 h-14 font-black rounded-2xl shadow-lg shadow-brand-500/20">
                                                        <CreditCard className="w-5 h-5" />
                                                        <span>Pay Invoice</span>
                                                    </Button>
                                                )}
                                            </div>
                                        </Card>
                                    ))
                                ) : (
                                    <div className="py-24 text-center bg-gray-50/50 rounded-3xl border border-dashed border-gray-200">
                                        <CreditCard className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                                        <p className="text-gray-500 font-medium text-lg">No invoices yet.</p>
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
