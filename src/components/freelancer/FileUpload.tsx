"use client";

import React, { useState, useRef } from "react";
import { Upload, X, File, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/common/Button";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface FileUploadProps {
    clientId: string;
    freelancerId: string;
    onUploadComplete?: () => void;
    className?: string;
}

export function FileUpload({ clientId, freelancerId, onUploadComplete, className }: FileUploadProps) {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
            setError(null);
            setSuccess(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setError(null);
            setSuccess(false);
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("clientId", clientId);
            formData.append("freelancerId", freelancerId);

            const response = await fetch("/api/files", {
                method: "POST",
                body: formData,
            });

            const result = await response.json();

            if (result.error) throw new Error(result.error);

            setSuccess(true);
            setFile(null);
            if (onUploadComplete) onUploadComplete();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className={cn("w-full", className)}>
            {!file && !success && (
                <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                        "relative border-2 border-dashed rounded-2xl p-8 transition-all cursor-pointer flex flex-col items-center justify-center text-center",
                        dragActive ? "border-brand-500 bg-brand-50/50" : "border-gray-200 hover:border-brand-400 hover:bg-gray-50"
                    )}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        onChange={handleChange}
                    />
                    <div className="p-4 bg-gray-50 rounded-2xl mb-4 group-hover:bg-brand-50 transition-colors">
                        <Upload className="w-8 h-8 text-gray-400 group-hover:text-brand-500 transition-colors" />
                    </div>
                    <p className="text-sm font-medium text-gray-900">Click to upload or drag and drop</p>
                    <p className="text-xs text-gray-500 mt-1">PDF, ZIP, PNG, JPG (up to 50MB)</p>
                </div>
            )}

            {file && !uploading && !success && (
                <div className="border border-gray-100 rounded-2xl p-6 bg-white shadow-premium flex items-center justify-between">
                    <div className="flex items-center space-x-4 overflow-hidden">
                        <div className="p-3 bg-brand-50 rounded-xl">
                            <File className="w-6 h-6 text-brand-600" />
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                            <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2 flex-shrink-0">
                        <button
                            onClick={() => setFile(null)}
                            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <Button size="sm" onClick={handleUpload}>
                            Upload
                        </Button>
                    </div>
                </div>
            )}

            {uploading && (
                <div className="border border-gray-100 rounded-2xl p-6 bg-white shadow-premium flex items-center justify-center space-x-3">
                    <Loader2 className="w-5 h-5 text-brand-600 animate-spin" />
                    <span className="text-sm font-medium text-gray-900">Uploading {file?.name}...</span>
                </div>
            )}

            {success && (
                <div className="border border-green-100 rounded-2xl p-6 bg-green-50 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                        <span className="text-sm font-medium text-green-700">File uploaded successfully!</span>
                    </div>
                    <button
                        onClick={() => setSuccess(false)}
                        className="text-xs font-semibold text-green-700 hover:text-green-800 uppercase tracking-wider"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {error && (
                <p className="mt-3 text-sm text-red-500 text-center">{error}</p>
            )}
        </div>
    );
}
