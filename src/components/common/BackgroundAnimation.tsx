"use client";

import React, { useState, useEffect, useRef } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface BackgroundAnimationProps {
    src: string;
    overlayClassName?: string;
    videoClassName?: string;
    containerClassName?: string;
    children?: React.ReactNode;
    opacity?: number;
    fallbackColor?: string;
}

export function BackgroundAnimation({
    src,
    overlayClassName,
    videoClassName,
    containerClassName,
    children,
    opacity = 1,
    fallbackColor = "bg-gray-50",
}: BackgroundAnimationProps) {
    const [isVideoLoaded, setIsVideoLoaded] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        // If the video is already cached and ready
        if (videoRef.current && videoRef.current.readyState >= 3) {
            setIsVideoLoaded(true);
        }
    }, [src]);

    return (
        <div className={cn("relative overflow-hidden w-full h-full isolate", containerClassName)}>
            {/* Fallback / Loading State Background */}
            <div
                className={cn(
                    "absolute inset-0 transition-opacity duration-1000 z-0",
                    fallbackColor,
                    isVideoLoaded ? "opacity-0" : "opacity-100"
                )}
            />

            {/* Video Background */}
            <video
                ref={videoRef}
                autoPlay
                muted
                loop
                playsInline
                onCanPlay={() => setIsVideoLoaded(true)}
                className={cn(
                    "absolute inset-0 w-full h-full object-cover z-0 pointer-events-none transition-opacity duration-1000",
                    isVideoLoaded ? "opacity-100" : "opacity-0",
                    videoClassName
                )}
                style={{ opacity: isVideoLoaded ? opacity : 0 }}
            >
                <source src={src} type="video/mp4" />
            </video>

            {/* Overlay */}
            <div
                className={cn(
                    "absolute inset-0 z-10 backdrop-blur-[1px]",
                    overlayClassName
                )}
            />

            {/* Content Container */}
            <div className="relative z-20 w-full h-full">
                {children}
            </div>
        </div>
    );
}
