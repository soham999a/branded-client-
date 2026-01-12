"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/common/Header";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { Heading } from "@/components/common/Typography";
import { Check, CreditCard, Lock, ArrowLeft } from "lucide-react";
import { BackgroundAnimation } from "@/components/common/BackgroundAnimation";

const PLAN_DETAILS = {
    "early-access": {
        name: "Early Access",
        price: "$9",
        interval: "/mo",
        features: [
            "Unlimited files",
            "Professional invoices",
            "One client portal"
        ]
    },
    "standard": {
        name: "Standard",
        price: "$19",
        interval: "/mo",
        features: [
            "Unlimited files",
            "Professional invoices",
            "5 client portals",
            "Custom branding"
        ]
    }
};

export default function CheckoutPage({ params }: { params: { plan: string } }) {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const plan = params.plan as keyof typeof PLAN_DETAILS;
    const planInfo = PLAN_DETAILS[plan];

    useEffect(() => {
        if (!planInfo) {
            router.push("/");
        }
    }, [planInfo, router]);

    const handleCheckout = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            console.log("Sending checkout request:", { plan, email, name });
            const response = await fetch("/api/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ plan, email, name }),
            });

            const data = await response.json();
            console.log("Checkout API response:", data);

            if (!response.ok) {
                console.error("Checkout failed:", data);
                throw new Error(data.error || "Failed to create checkout session");
            }

            // Redirect to Dodo Payments checkout
            if (data.checkoutUrl) {
                console.log("Redirecting to:", data.checkoutUrl);
                window.location.href = data.checkoutUrl;
            } else {
                throw new Error("No checkout URL received");
            }
        } catch (err: any) {
            console.error("Checkout error:", err);
            setError(err.message);
            setLoading(false);
        }
    };

    if (!planInfo) {
        return null;
    }

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Header />
            <div className="flex-grow relative">
                <BackgroundAnimation
                    src="/animations/pricing.mp4"
                    opacity={0.15}
                    overlayClassName="bg-gray-50/90"
                    containerClassName="absolute inset-0 w-full h-full"
                    fallbackColor="bg-gray-50"
                />

                <div className="relative z-20 min-h-full flex items-center justify-center p-4 py-20">
                    <div className="max-w-2xl w-full">
                        <button
                            onClick={() => router.push("/")}
                            className="flex items-center text-gray-600 hover:text-gray-900 mb-8 font-medium transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to pricing
                        </button>

                        <Card className="shadow-premium-lg border-gray-100/50 backdrop-blur-sm bg-white/90 p-10">
                            <div className="text-center mb-10">
                                <div className="inline-flex items-center justify-center w-16 h-16 bg-brand-50 rounded-2xl mb-6">
                                    <CreditCard className="w-8 h-8 text-brand-600" />
                                </div>
                                <Heading level={1} className="text-3xl font-black mb-2">
                                    Subscribe to {planInfo.name}
                                </Heading>
                                <div className="text-5xl font-black text-gray-900 mb-2">
                                    {planInfo.price}
                                    <span className="text-xl font-medium text-gray-400">{planInfo.interval}</span>
                                </div>
                                <p className="text-gray-500 font-medium">Billed monthly • Cancel anytime</p>
                            </div>

                            <div className="bg-gray-50 rounded-2xl p-6 mb-8">
                                <h3 className="font-bold text-gray-900 mb-4">What's included:</h3>
                                <ul className="space-y-3">
                                    {planInfo.features.map((feature, i) => (
                                        <li key={i} className="flex items-center text-gray-700 font-medium">
                                            <Check className="w-5 h-5 mr-3 text-brand-600 flex-shrink-0" />
                                            {feature}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <form onSubmit={handleCheckout} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-medium"
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-medium"
                                        placeholder="you@example.com"
                                        required
                                    />
                                </div>

                                {error && (
                                    <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                                        <p className="text-red-600 text-sm font-medium">{error}</p>
                                    </div>
                                )}

                                <Button
                                    type="submit"
                                    className="w-full h-14 text-lg font-black shadow-lg shadow-brand-500/20"
                                    disabled={loading}
                                >
                                    {loading ? "Processing..." : `Continue to Payment`}
                                </Button>

                                <div className="flex items-center justify-center text-sm text-gray-500 font-medium pt-4">
                                    <Lock className="w-4 h-4 mr-2" />
                                    Secure checkout powered by Dodo Payments
                                </div>
                            </form>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
