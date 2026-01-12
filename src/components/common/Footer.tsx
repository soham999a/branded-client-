"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

export function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="relative py-12 bg-white border-t border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-10 md:gap-4 text-center md:text-left">

                    {/* Brand Section */}
                    <Link href="/" className="flex items-center space-x-3 group cursor-pointer transition-opacity hover:opacity-80">
                        <Image
                            src="/logo.png"
                            alt="ClientPort Logo"
                            width={100}
                            height={32}
                            className="h-8 w-auto object-contain"
                        />
                        <span className="font-black text-xl tracking-tight text-gray-900">
                            ClientPort
                        </span>
                    </Link>

                    {/* Center: Copyright */}
                    <div className="text-sm font-medium text-gray-400 order-3 md:order-2">
                        © {currentYear} ClientPort. All rights reserved.
                    </div>

                    {/* Right Section: Links */}
                    <div className="flex items-center space-x-8 order-2 md:order-3">
                        <Link
                            href="/privacy"
                            className="text-sm font-bold text-gray-500 hover:text-brand-600 transition-colors"
                        >
                            Privacy
                        </Link>
                        <Link
                            href="/terms"
                            className="text-sm font-bold text-gray-500 hover:text-brand-600 transition-colors"
                        >
                            Terms
                        </Link>
                    </div>

                </div>
            </div>
        </footer>
    );
}
