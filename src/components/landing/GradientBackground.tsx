"use client";

import React, { useRef } from "react";
import { motion, useTransform, useSpring, useMotionValue } from "framer-motion";

export function GradientBackground() {
    const containerRef = useRef<HTMLDivElement>(null);
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    const springConfig = { damping: 25, stiffness: 150 };
    const dx = useSpring(useTransform(mouseX, [-0.5, 0.5], [-30, 30]), springConfig);
    const dy = useSpring(useTransform(mouseY, [-0.5, 0.5], [-30, 30]), springConfig);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        mouseX.set(x);
        mouseY.set(y);
    };

    return (
        <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            className="absolute inset-0 overflow-hidden pointer-events-auto z-0 bg-[#fdfdff]"
        >
            {/* Layered Blobs */}
            <motion.div
                style={{ x: dx, y: dy }}
                className="absolute inset-0 z-0"
            >
                {/* Purple Blob */}
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 45, 0],
                        opacity: [0.3, 0.5, 0.3],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: "linear",
                    }}
                    className="absolute -top-[10%] -right-[5%] w-[65%] h-[75%] rounded-full bg-gradient-to-br from-indigo-300/40 via-purple-300/30 to-transparent blur-[110px]"
                />

                {/* Pink/Blue Blob */}
                <motion.div
                    animate={{
                        scale: [1.2, 1, 1.2],
                        rotate: [0, -30, 0],
                        opacity: [0.2, 0.4, 0.2],
                    }}
                    transition={{
                        duration: 25,
                        repeat: Infinity,
                        ease: "linear",
                    }}
                    className="absolute -bottom-[15%] -left-[10%] w-[75%] h-[85%] rounded-full bg-gradient-to-tr from-pink-200/30 via-sky-200/30 to-brand-100/10 blur-[130px]"
                />

                {/* Central Brand Glow */}
                <motion.div
                    animate={{
                        opacity: [0.1, 0.25, 0.1],
                        scale: [0.8, 1.1, 0.8],
                    }}
                    transition={{
                        duration: 15,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] rounded-full bg-brand-400/20 blur-[140px]"
                />
            </motion.div>

            {/* Noise Grain Overlay - Higher visibility for "premium" feel */}
            <div className="absolute inset-0 opacity-[0.06] pointer-events-none mix-blend-overlay z-10">
                <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                    <filter id="noiseFilter">
                        <feTurbulence
                            type="fractalNoise"
                            baseFrequency="0.65"
                            numOctaves="3"
                            stitchTiles="stitch"
                        />
                    </filter>
                    <rect width="100%" height="100%" filter="url(#noiseFilter)" />
                </svg>
            </div>

            {/* Mesh/Gloss Finish */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-white/70 pointer-events-none" />
        </div>
    );
}
