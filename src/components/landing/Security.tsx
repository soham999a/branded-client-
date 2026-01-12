"use client";

import React from "react";
import { motion } from "framer-motion";
import { Lock, ShieldCheck } from "lucide-react";
import { Heading } from "@/components/common/Typography";

const stats = [
    { label: "SSL Encrypted", val: "256-bit" },
    { label: "Uptime", val: "99.9%" },
    { label: "Backup", val: "Daily" },
    { label: "Support", val: "24/7" },
];

export function Security() {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.2,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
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
        <section className="relative py-40 overflow-hidden bg-[#0a0a0b] text-white">
            {/* Atmosphere: Subtle Radial Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-brand-500/5 rounded-full blur-[120px] pointer-events-none" />

            {/* Noise Grain Overlay */}
            <div className="absolute inset-0 opacity-[0.15] pointer-events-none mix-blend-overlay z-10">
                <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                    <filter id="securityNoise">
                        <feTurbulence
                            type="fractalNoise"
                            baseFrequency="0.65"
                            numOctaves="3"
                            stitchTiles="stitch"
                        />
                    </filter>
                    <rect width="100%" height="100%" filter="url(#securityNoise)" />
                </svg>
            </div>

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-20">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1 }}
                    className="relative inline-block mb-10 md:mb-12"
                >
                    {/* Oversized Decorative Icon */}
                    <Lock className="w-16 h-16 md:w-24 md:h-24 text-white opacity-[0.03] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-[2] md:scale-[2.5]" />
                    <div className="relative w-14 h-14 md:w-16 md:h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 backdrop-blur-sm">
                        <ShieldCheck className="w-7 h-7 md:w-8 md:h-8 text-brand-400" />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="px-2"
                >
                    <Heading level={2} className="text-white text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-6 md:mb-8 tracking-tight leading-[1.1]">
                        Enterprise-grade security, <br />
                        <span className="text-white/40 text-2xl sm:text-3xl md:text-5xl lg:text-6xl">designed for independent stars.</span>
                    </Heading>

                    <p className="text-white/50 text-base md:text-xl max-w-2xl mx-auto leading-relaxed font-medium mb-12 md:mb-20">
                        Your data and your clients' files are protected with industry-standard encryption.
                        Focus on your craft, we'll focus on the safety.
                    </p>
                </motion.div>

                {/* Metrics Grid */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6"
                >
                    {stats.map((stat, i) => (
                        <motion.div
                            key={i}
                            variants={itemVariants}
                            whileHover={{ y: -4, borderColor: "rgba(255,255,255,0.2)" }}
                            className="group relative p-8 rounded-[2rem] bg-white/[0.03] border border-white/[0.05] backdrop-blur-md transition-all duration-300"
                        >
                            <div className="text-2xl md:text-3xl font-black text-white mb-2 tracking-tight">
                                {stat.val}
                            </div>
                            <div className="text-xs font-bold text-white/40 uppercase tracking-[0.2em]">
                                {stat.label}
                            </div>

                            {/* Subtle inner glow on hover */}
                            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        </motion.div>
                    ))}
                </motion.div>
            </div>

            {/* Modern bottom divider */}
            <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/5 to-transparent" />
        </section>
    );
}
