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
            <div className={cn(
                "absolute -right-4 -top-4 w-24 h-24 blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 rounded-full",
                warning ? "bg-amber-500" : "bg-brand-500"
            )} />

            <div className="flex justify-between items-start mb-6">
                <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300",
                    warning
                        ? "bg-amber-50 text-amber-600 border border-amber-100 shadow-sm shadow-amber-500/10"
                        : "bg-brand-50 text-brand-600 border border-brand-100 shadow-sm shadow-brand-500/10 group-hover:scale-110"
                )}>
                    {icon}
                </div>
                {trend && (
                    <span className={cn(
                        "text-xs font-black tracking-wider uppercase px-3 py-1.5 rounded-full border shadow-sm",
                        trend.positive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                            : "bg-rose-50 text-rose-700 border-rose-100"
                    )}>
                        {trend.value}
                    </span>
                )}
            </div>

            <div className="mt-auto">
                <p className="text-[11px] font-black text-gray-400 mb-2 tracking-[0.1em] uppercase">
                    {label}
                </p>
                <div className="flex items-center gap-3">
                    <Heading level={2} className={cn(
                        "text-4xl font-black tracking-tight text-gray-900",
                        warning && "text-amber-600"
                    )}>
                        {value}
                    </Heading>
                    {action}
                </div>
                {description && (
                    <p className="text-sm text-gray-500 mt-3 font-medium leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}
