"use client";

import React from "react";
import { motion } from "framer-motion";
import { Heading } from "@/components/common/Typography";
import {
    Plus,
    Share2,
    CreditCard,
    Bell,
    ShieldCheck,
    Layout,
    Clock,
    Zap
} from "lucide-react";

const features = [
    {
        title: "Branded Portals",
        description: "One link for everything. Your logo, your colors, your brand.",
        icon: <Layout className="w-5 h-5" />,
        color: "text-brand-600",
        bg: "bg-brand-50"
    },
    {
        title: "Secure Delivery",
        description: "Encryption-first file sharing with automatic access logs.",
        icon: <ShieldCheck className="w-5 h-5" />,
        color: "text-indigo-600",
        bg: "bg-indigo-50"
    },
    {
        title: "Fast Payments",
        description: "Accept credit cards and bank transfers directly in the portal.",
        icon: <CreditCard className="w-5 h-5" />,
        color: "text-purple-600",
        bg: "bg-purple-50"
    },
    {
        title: "Smart Reminders",
        description: "We follow up on late payments and unsigned files for you.",
        icon: <Bell className="w-5 h-5" />,
        color: "text-rose-600",
        bg: "bg-rose-50"
    }
];

export function Features() {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: 0.6,
                ease: [0.21, 1.02, 0.47, 0.98] as any,
            },
        },
    };

    return (
        <section id="features" className="relative py-32 overflow-hidden bg-white">
            {/* Subtle Background Gradient */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(45%_40%_at_50%_50%,rgba(124,58,237,0.03)_0%,rgba(255,255,255,0)_100%)] pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
                <div className="grid lg:grid-cols-12 gap-16 lg:gap-24 items-start">

                    {/* Left Column: Headline & Bio */}
                    <div className="lg:col-span-5 md:sticky md:top-32 mb-12 lg:mb-0">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className="px-2"
                        >
                            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold uppercase tracking-wider mb-6">
                                <Zap className="w-3 h-3" />
                                <span>The Standard for Professionals</span>
                            </div>

                            <Heading level={2} className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] mb-6 md:mb-8 text-gray-900">
                                Everything you need <br />
                                <span className="text-gray-400">to look professional.</span>
                            </Heading>

                            <p className="text-lg md:text-xl text-gray-500 font-medium leading-relaxed max-w-md">
                                Stop using five different apps to manage one client.
                                Everything is now in one premium, unified space.
                            </p>
                        </motion.div>
                    </div>

                    {/* Right Column: Feature Cards */}
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        className="lg:col-span-7 grid sm:grid-cols-2 gap-6"
                    >
                        {features.map((feature, i) => (
                            <motion.div
                                key={i}
                                variants={itemVariants}
                                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                                className="group relative p-8 rounded-[2rem] bg-white border border-gray-100 hover:border-brand-200 transition-all duration-300 hover:shadow-2xl hover:shadow-brand-500/5"
                            >
                                {/* Accent Glow */}
                                <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-brand-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                                <div className="relative z-10">
                                    <div className={`w-12 h-12 ${feature.bg} rounded-2xl flex items-center justify-center ${feature.color} mb-6 transform group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 shadow-sm`}>
                                        {feature.icon}
                                    </div>

                                    <h3 className="text-xl font-bold text-gray-900 mb-3 tracking-tight">
                                        {feature.title}
                                    </h3>

                                    <p className="text-gray-500 font-medium leading-relaxed">
                                        {feature.description}
                                    </p>
                                </div>

                                {/* Corner Gradient Accent */}
                                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-gray-50 to-transparent opacity-40 group-hover:opacity-0 transition-opacity" />
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
