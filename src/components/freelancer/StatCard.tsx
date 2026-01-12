import React from "react";
import { Card } from "@/components/common/Card";
import { Heading } from "@/components/common/Typography";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export interface StatCardProps {
    label: string;
    value: string | number;
    description?: string;
    icon?: React.ReactNode;
    trend?: {
        value: string;
        positive: boolean;
    };
    action?: React.ReactNode;
    warning?: boolean;
    className?: string;
}

export function StatCard({ label, value, description, icon, trend, action, warning, className }: StatCardProps) {
    return (
        <div className={cn(
            "bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group flex flex-col h-full",
            className
        )}>
            {/* Subtle Gradient Glow Background */}
            {/* Background Glow */}
            <div className={cn(
                "absolute -right-4 -top-4 w-24 h-24 blur-3xl rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-700",
                warning ? "bg-amber-500" : "bg-brand-500"
            )} />

            <div className="flex justify-between items-start mb-6 md:mb-8 relative z-10">
                <div className={cn(
                    "w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center transition-all shadow-sm",
                    warning
                        ? "bg-amber-50 text-amber-600 border border-amber-100 shadow-amber-500/10"
                        : "bg-brand-50 text-brand-600 border border-brand-100 shadow-brand-500/10 group-hover:scale-110"
                )}>
                    {icon}
                </div>
                {trend && (
                    <div className={cn(
                        "text-[10px] md:text-xs font-black tracking-wider uppercase px-2 py-1 md:px-3 md:py-1.5 rounded-full border shadow-sm",
                        trend.positive
                            ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                            : "bg-rose-50 text-rose-600 border-rose-100"
                    )}>
                        {trend.value}
                    </div>
                )}
                {action && (
                    <div className="relative z-20">
                        {action}
                    </div>
                )}
            </div>

            <div className="mt-auto relative z-10">
                <div className="text-[10px] md:text-[11px] font-black text-gray-400 uppercase tracking-[0.1em] mb-1 md:mb-2">{label}</div>
                <div className="flex items-baseline gap-2">
                    <div className={cn(
                        "text-3xl md:text-4xl font-black tracking-tight text-gray-900 leading-none",
                        warning && "text-amber-600"
                    )}>
                        {value}
                    </div>
                </div>
                {description && (
                    <p className="mt-3 md:mt-4 text-xs md:text-sm font-medium text-gray-400 leading-relaxed max-w-[200px]">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}
