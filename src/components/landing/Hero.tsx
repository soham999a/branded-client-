"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Heading } from "@/components/common/Typography";
import { GradientBackground } from "./GradientBackground";
import Link from "next/link";

export function Hero() {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.15,
                delayChildren: 0.3,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30, filter: "blur(10px)" },
        visible: {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            transition: {
                duration: 0.8,
                ease: [0.21, 1.02, 0.47, 0.98] as any,
            },
        },
    };

    return (
        <section className="relative min-h-screen flex items-center pt-32 pb-20 overflow-hidden bg-white">
            {/* Background Component */}
            <GradientBackground />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-20">
                <div className="grid lg:grid-cols-12 gap-12 items-center">
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="lg:col-span-7 text-center lg:text-left"
                    >
                        {/* Badge */}
                        <motion.div variants={itemVariants} className="inline-block group mb-8">
                            <div className="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-semibold 
                  bg-white/40 backdrop-blur-xl border border-white/40 shadow-sm 
                  hover:shadow-md hover:border-brand-200/50 hover:bg-white/60 
                  transition-all duration-300 cursor-default"
                            >
                                <Sparkles className="w-4 h-4 mr-2 text-brand-500 animate-pulse" />
                                <span className="bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent italic">
                                    Trusted by 20+ top-tier freelancers
                                </span>
                            </div>
                        </motion.div>

                        {/* Headline */}
                        <motion.div variants={itemVariants}>
                            <Heading className="mb-6 text-4xl sm:text-5xl md:text-7xl lg:text-[5.5rem] font-black tracking-tight leading-[1.05] md:leading-[1.02] text-gray-900 px-2 lg:px-0">
                                One professional link <br className="hidden md:block" />
                                <span className="bg-gradient-to-br from-brand-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent italic px-1">
                                    per client.
                                </span>
                            </Heading>
                        </motion.div>

                        {/* Subheadline */}
                        <motion.div variants={itemVariants}>
                            <p className="text-lg md:text-2xl text-gray-600 mb-10 md:mb-12 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium px-4 lg:px-0">
                                Files, invoices, and updates in one premium portal. <br className="hidden sm:block" />
                                Transform your workflow and get paid faster.
                            </p>
                        </motion.div>

                        {/* CTAs */}
                        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center gap-4 md:gap-5 justify-center lg:justify-start px-6 lg:px-0">
                            <Link href="/auth" className="w-full sm:w-auto">
                                <Button
                                    size="lg"
                                    className="group relative w-full h-14 md:h-16 px-10 md:px-12 text-base md:text-lg font-bold
                      bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500
                      shadow-xl shadow-brand-500/20 border-none transition-all duration-300
                      active:scale-95"
                                >
                                    Get Early Access
                                    <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity blur-xl -z-10" />
                                </Button>
                            </Link>
                            <Link href="#how-it-works" className="w-full sm:w-auto">
                                <Button
                                    variant="outline"
                                    size="lg"
                                    className="w-full h-14 md:h-16 px-10 md:px-12 text-base md:text-lg font-bold border-gray-200/60
                      bg-white/30 backdrop-blur-lg hover:bg-white/50 hover:border-brand-200
                      transition-all duration-300 group"
                                >
                                    Watch Demo
                                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </Button>
                            </Link>
                        </motion.div>
                    </motion.div>

                    {/* Mockup Preview (Moved into Hero) */}
                    <motion.div
                        initial={{ opacity: 0, x: 40, scale: 0.95 }}
                        whileInView={{ opacity: 1, x: 0, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.6, duration: 1, ease: [0.21, 1.02, 0.47, 0.98] }}
                        className="lg:col-span-5 relative lg:block hidden"
                    >
                        <div className="relative group p-2 bg-gradient-to-b from-white/40 to-white/10 rounded-[2rem] border border-white/40 backdrop-blur-3xl shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-700">
                            <div className="bg-white rounded-[1.8rem] shadow-premium-lg border border-gray-100 overflow-hidden aspect-[4/5] relative">
                                <div className="absolute inset-0 flex flex-col font-sans z-20 bg-[#fbfcfd]">
                                    <div className="h-12 border-b border-gray-100 bg-white/80 backdrop-blur-md flex items-center px-4 justify-between">
                                        <div className="flex space-x-1.5">
                                            <div className="w-2.5 h-2.5 rounded-full bg-red-400/20"></div>
                                            <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/20"></div>
                                            <div className="w-2.5 h-2.5 rounded-full bg-green-400/20"></div>
                                        </div>
                                    </div>
                                    <div className="p-6 space-y-6">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-brand-600 rounded-lg"></div>
                                            <div className="space-y-1.5">
                                                <div className="h-3 w-20 bg-gray-900 rounded-full"></div>
                                                <div className="h-2 w-12 bg-gray-400 rounded-full"></div>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            {[1, 2].map(i => (
                                                <div key={i} className="p-4 bg-white border border-gray-100 rounded-xl shadow-sm">
                                                    <div className="w-8 h-8 bg-gray-50 rounded-md mb-3"></div>
                                                    <div className="h-2 w-10 bg-gray-200 rounded-full mb-1"></div>
                                                    <div className="h-4 w-16 bg-gray-900 rounded-full"></div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="bg-gray-50/50 rounded-xl border border-gray-100 p-4 space-y-3">
                                            {[1, 2, 3].map(i => (
                                                <div key={i} className="flex items-center space-x-3">
                                                    <div className="w-6 h-6 bg-white border border-gray-100 rounded-full" />
                                                    <div className="h-2 w-full bg-gray-200 rounded-full" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {/* Floating decorative cards */}
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute -right-6 top-1/4 bg-white p-4 rounded-2xl shadow-xl border border-gray-100 z-30 hidden xl:block"
                            >
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold">✓</div>
                                    <div>
                                        <div className="text-[10px] font-bold text-gray-900">Invoice Paid</div>
                                        <div className="text-[8px] text-gray-500">$1,250.00</div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Foreground elements */}
            <motion.div
                animate={{
                    x: [0, -20, 0],
                    y: [0, 30, 0],
                }}
                transition={{
                    duration: 15,
                    repeat: Infinity,
                    ease: "linear",
                }}
                className="absolute bottom-[10%] right-[10%] w-64 h-64 bg-brand-200/10 rounded-full blur-3xl pointer-events-none z-10"
            />
        </section>
    );
}
