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
            className="fixed top-6 left-0 right-0 z-50 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
            initial={{ y: 0, opacity: 1 }}
            animate={{
                y: isVisible ? 0 : -100,
                opacity: isVisible ? 1 : 0
            }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
        >
            <div className="bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg shadow-gray-200/20 rounded-2xl md:rounded-full h-16 flex items-center px-6">
                <div className="flex justify-between items-center w-full">
                    <div className="flex items-center">
                        <Link href="/" className="flex items-center space-x-3 group">
                            <Image
                                src="/logo.png"
                                alt="ClientPort Logo"
                                width={120}
                                height={40}
                                className="h-10 w-auto object-contain transform group-hover:scale-105 transition-transform duration-300"
                                priority
                            />
                            <span className="font-bold text-xl tracking-tight text-gray-900 leading-none">ClientPort</span>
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
                        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-gray-500 hover:bg-gray-50 rounded-lg transition-colors">
                            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Nav */}
            {isMenuOpen && (
                <div className="md:hidden mt-3 bg-white/90 backdrop-blur-xl border border-white/40 shadow-xl rounded-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-4 space-y-1">
                        <Link href="/#features" onClick={() => setIsMenuOpen(false)} className="block px-4 py-3 text-base font-semibold text-gray-700 hover:bg-gray-50 rounded-xl transition-colors">Features</Link>
                        <Link href="/#pricing" onClick={() => setIsMenuOpen(false)} className="block px-4 py-3 text-base font-semibold text-gray-700 hover:bg-gray-50 rounded-xl transition-colors">Pricing</Link>
                        <div className="my-2 border-t border-gray-100 mx-4" />
                        {user ? (
                            <div className="p-2 space-y-2">
                                <Link href="/dashboard" onClick={() => setIsMenuOpen(false)} className="block w-full text-center px-4 py-3.5 text-base font-bold bg-brand-600 text-white rounded-xl shadow-lg">Dashboard</Link>
                                <button onClick={() => signOut()} className="w-full text-center px-4 py-3 text-base font-semibold text-gray-500">Sign Out</button>
                            </div>
                        ) : (
                            <div className="p-2 space-y-2">
                                <Link href="/auth" onClick={() => setIsMenuOpen(false)} className="block w-full text-center px-4 py-3 text-base font-semibold text-gray-700">Sign In</Link>
                                <Link href="/auth" onClick={() => setIsMenuOpen(false)} className="block w-full text-center px-4 py-3.5 text-base font-bold bg-gray-900 text-white rounded-xl shadow-lg">Get Started</Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </motion.header>
    );
}
