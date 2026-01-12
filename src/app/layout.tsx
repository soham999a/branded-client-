import React from "react";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const font = Plus_Jakarta_Sans({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ClientPort | Branded Client Portals for Freelancers",
  description: "One professional link per client — files, invoices, updates.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${font.className} min-h-screen bg-[#fdfdfd] text-[#1a1a1a] antialiased selection:bg-brand-100`}>
        <AuthProvider>
          <React.Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div></div>}>
            {children}
          </React.Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}
