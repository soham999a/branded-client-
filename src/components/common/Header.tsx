"use client";

import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { Button } from "./Button";
import { Menu, X, User } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";

export function Header() {
    const { user, signOut } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isVisible, setIsVisible] = useState(true);
    const { scrollY } = useScroll();
    const [lastScrollY, setLastScrollY] = useState(0);

    useMotionValueEvent(scrollY, "change", (latest) => {
        if (latest < 50) {
            setIsVisible(true);
            return;
        }

        const direction = latest > lastScrollY ? "down" : "up";
        if (direction === "down" && isVisible && !isMenuOpen) {
            setIsVisible(false);
        } else if (direction === "up" && !isVisible) {
            setIsVisible(true);
        }
        setLastScrollY(latest);
    });

    return (
        <motion.header
            className="fixed top-4 md:top-6 left-0 right-0 z-50 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
            initial={{ y: 0, opacity: 1 }}
            animate={{
                y: isVisible ? 0 : -100,
                opacity: isVisible ? 1 : 0
            }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
        >
            <div className="bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg shadow-gray-200/20 rounded-2xl md:rounded-full h-14 md:h-16 flex items-center px-4 md:px-6">
                <div className="flex justify-between items-center w-full">
                    <div className="flex items-center">
                        <Link href="/" className="flex items-center space-x-2 md:space-x-3 group">
                            <Image
                                src="/logo.png"
                                alt="ClientPort Logo"
                                width={100}
                                height={32}
                                className="h-8 md:h-10 w-auto object-contain transform group-hover:scale-105 transition-transform duration-300"
                                priority
                            />
                            <span className="font-black text-lg md:text-xl tracking-tight text-gray-900 leading-none">ClientPort</span>
                        </Link>
                    </div>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center space-x-10">
                        <Link href="/#features" className="text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors">Features</Link>
                        <Link href="/#pricing" className="text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors">Pricing</Link>
                        {user ? (
                            <div className="flex items-center space-x-6 pl-6 border-l border-gray-100">
                                <Link href="/dashboard">
                                    <Button size="sm" className="rounded-full px-5 py-2.5 bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-500/10 border-none h-auto text-xs font-bold uppercase tracking-wider">
                                        Dashboard
                                    </Button>
                                </Link>
                                <button onClick={() => signOut()} className="text-sm font-semibold text-gray-400 hover:text-gray-900 transition-colors">Sign Out</button>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-6 pl-6 border-l border-gray-100">
                                <Link href="/auth" className="text-sm font-semibold text-gray-500 hover:text-gray-900">Sign In</Link>
                                <Link href="/auth">
                                    <Button size="sm" className="rounded-full px-6 py-2.5 bg-gray-900 hover:bg-black shadow-lg shadow-gray-900/10 border-none h-auto text-xs font-bold uppercase tracking-wider text-white">
                                        Get Started
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </nav>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="p-2 text-gray-900 hover:bg-gray-100/50 rounded-xl transition-all active:scale-95"
                            aria-label="Toggle menu"
                        >
                            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Nav */}
            {isMenuOpen && (
                <div className="md:hidden mt-3 bg-white/95 backdrop-blur-2xl border border-white/40 shadow-2xl rounded-3xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
                    <div className="px-3 py-4 space-y-1">
                        <Link
                            href="/#features"
                            onClick={() => setIsMenuOpen(false)}
                            className="block px-5 py-4 text-lg font-bold text-gray-900 hover:bg-gray-50 rounded-[1.25rem] transition-all active:scale-[0.98]"
                        >
                            Features
                        </Link>
                        <Link
                            href="/#pricing"
                            onClick={() => setIsMenuOpen(false)}
                            className="block px-5 py-4 text-lg font-bold text-gray-900 hover:bg-gray-50 rounded-[1.25rem] transition-all active:scale-[0.98]"
                        >
                            Pricing
                        </Link>
                        <div className="my-3 border-t border-gray-100 mx-5" />
                        {user ? (
                            <div className="p-2 space-y-3">
                                <Link
                                    href="/dashboard"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="block w-full text-center px-6 py-5 text-lg font-black bg-brand-600 text-white rounded-[1.5rem] shadow-xl shadow-brand-500/20 active:scale-[0.98] transition-all"
                                >
                                    Dashboard
                                </Link>
                                <button
                                    onClick={() => { signOut(); setIsMenuOpen(false); }}
                                    className="w-full text-center px-6 py-4 text-base font-bold text-gray-400 active:scale-[0.98] transition-all"
                                >
                                    Sign Out
                                </button>
                            </div>
                        ) : (
                            <div className="p-2 space-y-3">
                                <Link
                                    href="/auth"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="block w-full text-center px-6 py-4 text-lg font-bold text-gray-500 active:scale-[0.98] transition-all"
                                >
                                    Sign In
                                </Link>
                                <Link
                                    href="/auth"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="block w-full text-center px-6 py-5 text-lg font-black bg-gray-900 text-white rounded-[1.5rem] shadow-2xl shadow-gray-900/20 active:scale-[0.98] transition-all"
                                >
                                    Get Started
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </motion.header>
    );
}
