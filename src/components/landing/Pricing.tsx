"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check, Zap, Sparkles, ShieldCheck } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Heading } from "@/components/common/Typography";
import { useRouter } from "next/navigation";

export function Pricing() {
    const router = useRouter();

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: 0.8,
                ease: [0.21, 1.02, 0.47, 0.98] as any,
            },
        },
    };

    return (
        <section id="pricing" className="relative py-40 overflow-hidden bg-white">
            {/* Background Decor */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand-50/20 via-transparent to-transparent pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                {/* Header */}
                <div className="text-center mb-16 md:mb-24 px-4">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold uppercase tracking-wider mb-6"
                    >
                        <Sparkles className="w-3 h-3" />
                        <span>Fair & Simple</span>
                    </motion.div>
                    <Heading level={2} className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight mb-6">
                        Simple pricing, <br className="sm:hidden" />
                        <span className="text-gray-400">no surprises.</span>
                    </Heading>
                    <p className="text-lg md:text-xl text-gray-500 font-medium max-w-2xl mx-auto leading-relaxed">
                        Give your clients the premium experience they deserve.
                        Pay monthly. Cancel anytime.
                    </p>
                </div>

                {/* Pricing Cards */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    className="grid lg:grid-cols-2 gap-10 md:gap-8 max-w-5xl mx-auto items-end px-4 sm:px-6"
                >
                    {/* Early Access Plan */}
                    <motion.div
                        variants={itemVariants}
                        className="group relative p-8 md:p-10 rounded-[2.5rem] bg-white border border-gray-100 flex flex-col transition-all duration-300 hover:border-brand-200"
                    >
                        <div className="mb-10">
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Early Access</h3>
                            <div className="flex items-baseline gap-1 mb-4">
                                <span className="text-4xl md:text-5xl font-black text-gray-900">$9</span>
                                <span className="text-lg font-medium text-gray-400">/mo</span>
                            </div>
                            <p className="text-gray-500 font-medium leading-relaxed">
                                Perfect for solo freelancers starting their journey.
                            </p>
                        </div>

                        <div className="flex-grow space-y-5 md:space-y-6 mb-10 md:mb-12">
                            {[
                                "Unlimited files",
                                "Professional invoices",
                                "One client portal"
                            ].map((feature, i) => (
                                <div key={i} className="flex items-center text-gray-600 font-medium group/feat text-sm md:text-base">
                                    <div className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-gray-50 flex items-center justify-center mr-3 group-hover/feat:bg-brand-50 transition-colors">
                                        <Check className="w-3 h-3 md:w-3.5 md:h-3.5 text-gray-400 group-hover/feat:text-brand-600 transition-colors" />
                                    </div>
                                    {feature}
                                </div>
                            ))}
                        </div>

                        <div className="mt-auto">
                            <Button
                                variant="outline"
                                className="w-full h-14 md:h-16 text-base md:text-lg font-bold border-gray-200 hover:bg-gray-50 transition-all rounded-2xl"
                                onClick={() => router.push('/checkout/early-access')}
                            >
                                Get Started
                            </Button>
                            <p className="text-center text-xs text-gray-400 font-medium mt-4">
                                No hidden fees • Cancel anytime
                            </p>
                        </div>
                    </motion.div>

                    {/* Standard Plan (Primary) */}
                    <motion.div
                        variants={itemVariants}
                        className="group relative p-8 md:p-12 rounded-[2.5rem] md:rounded-[3rem] bg-white border border-brand-100 flex flex-col shadow-2xl shadow-brand-500/10 lg:scale-105 z-20"
                    >
                        {/* Tag */}
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-brand-600 text-white text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] shadow-lg shadow-brand-500/40 whitespace-nowrap">
                            Most Popular
                        </div>

                        {/* Glowing Accent */}
                        <div className="absolute inset-0 rounded-[2.5rem] md:rounded-[3rem] bg-gradient-to-b from-brand-50/30 to-transparent pointer-events-none" />

                        <div className="mb-10 md:mb-12 relative z-10">
                            <div className="flex items-center space-x-2 mb-2">
                                <h3 className="text-xl md:text-2xl font-bold text-gray-900">Standard</h3>
                                <Zap className="w-5 h-5 text-brand-600 fill-brand-600" />
                            </div>
                            <div className="flex items-baseline gap-1 mb-4">
                                <span className="text-5xl md:text-6xl font-black text-gray-900">$19</span>
                                <span className="text-lg md:text-xl font-medium text-gray-400">/mo</span>
                            </div>
                            <p className="text-gray-600 font-medium leading-relaxed text-base md:text-lg">
                                For serious freelancers ready to scale their business.
                            </p>
                        </div>

                        <div className="flex-grow space-y-6 md:space-y-8 mb-12 md:mb-14 relative z-10">
                            {[
                                "Unlimited files & storage",
                                "Professional invoicing",
                                "5 custom client portals",
                                "Custom brand identity",
                                "Priority email support"
                            ].map((feature, i) => (
                                <div key={i} className="flex items-center text-gray-700 font-bold group/feat text-sm md:text-base">
                                    <div className="w-6 h-6 md:w-8 md:h-8 rounded-xl bg-brand-50 flex items-center justify-center mr-3 md:mr-4 group-hover/feat:scale-110 transition-transform">
                                        <Check className="w-3.5 h-3.5 md:w-4 md:h-4 text-brand-600" />
                                    </div>
                                    {feature}
                                </div>
                            ))}
                        </div>

                        <div className="mt-auto relative z-10">
                            <Button
                                className="w-full h-14 md:h-16 text-lg md:text-xl font-black bg-brand-600 text-white hover:bg-brand-700 shadow-xl shadow-brand-500/20 transform hover:scale-[1.02] transition-all rounded-[1.25rem]"
                                onClick={() => router.push('/checkout/standard')}
                            >
                                Go Pro Now
                            </Button>
                            <div className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4 mt-6">
                                <p className="text-[10px] text-brand-600/60 font-bold uppercase tracking-widest text-center">Secure Checkout</p>
                                <div className="hidden sm:block w-1 h-1 rounded-full bg-gray-200" />
                                <p className="text-[10px] text-brand-600/60 font-bold uppercase tracking-widest leading-none flex items-center justify-center">
                                    <ShieldCheck className="w-3 h-3 mr-1" /> Enterprise Security
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
}
