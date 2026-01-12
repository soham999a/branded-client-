"use client";

import React, { useState } from "react";
import { X, Plus, Trash2, Loader2, DollarSign } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Heading } from "@/components/common/Typography";
import { Card } from "@/components/common/Card";
import { motion, AnimatePresence } from "framer-motion";

interface InvoiceItem {
    id: string;
    description: string;
    quantity: number;
    rate: number;
}

interface CreateInvoiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    clients: any[];
    freelancerId: string;
    onSuccess?: () => void;
}

export function CreateInvoiceModal({ isOpen, onClose, clients, freelancerId, onSuccess }: CreateInvoiceModalProps) {
    const [selectedClientId, setSelectedClientId] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [items, setItems] = useState<InvoiceItem[]>([
        { id: Math.random().toString(), description: "", quantity: 1, rate: 0 }
    ]);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const addItem = () => {
        setItems([...items, { id: Math.random().toString(), description: "", quantity: 1, rate: 0 }]);
    };

    const removeItem = (id: string) => {
        if (items.length > 1) {
            setItems(items.filter(i => i.id !== id));
        }
    };

    const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
        setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
    };

    const calculateTotal = () => {
        return items.reduce((acc, item) => acc + (item.quantity * item.rate), 0);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedClientId) {
            setError("Please select a client.");
            return;
        }

        setSubmitting(true);
        setError("");

        try {
            const totalCents = Math.round(calculateTotal() * 100);
            const response = await fetch("/api/invoices", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    clientId: selectedClientId,
                    freelancerId,
                    amountCents: totalCents,
                    dueDate,
                    items // Pass items for metadata if needed
                }),
            });

            const result = await response.json();
            if (result.error) throw new Error(result.error);

            if (onSuccess) onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4 lg:p-8"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed inset-0 z-[60] flex items-center justify-center pointer-events-none p-4 lg:p-8"
                    >
                        <Card className="w-full max-w-2xl max-h-full overflow-hidden flex flex-col pointer-events-auto shadow-2xl bg-white border-0">
                            <div className="flex justify-between items-center p-6 border-b border-gray-100">
                                <Heading level={2} className="text-xl">Create New Invoice</Heading>
                                <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto p-6 space-y-8">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Select Client</label>
                                        <select
                                            value={selectedClientId}
                                            onChange={(e) => setSelectedClientId(e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-brand-500 focus:bg-white focus:border-transparent outline-none transition-all appearance-none"
                                            required
                                        >
                                            <option value="">Choose a client...</option>
                                            {clients.map(client => (
                                                <option key={client.id} value={client.id}>{client.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Due Date</label>
                                        <input
                                            type="date"
                                            value={dueDate}
                                            onChange={(e) => setDueDate(e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-brand-500 focus:bg-white focus:border-transparent outline-none transition-all"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Line Items</label>
                                        <button
                                            type="button"
                                            onClick={addItem}
                                            className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center space-x-1"
                                        >
                                            <Plus className="w-4 h-4" />
                                            <span>Add Item</span>
                                        </button>
                                    </div>

                                    <div className="space-y-3">
                                        {items.map((item, index) => (
                                            <div key={item.id} className="flex gap-3 group">
                                                <div className="flex-grow">
                                                    <input
                                                        placeholder="Description"
                                                        value={item.description}
                                                        onChange={(e) => updateItem(item.id, "description", e.target.value)}
                                                        className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50/50 text-sm focus:ring-2 focus:ring-brand-500 focus:bg-white outline-none transition-all"
                                                        required
                                                    />
                                                </div>
                                                <div className="w-24">
                                                    <input
                                                        type="number"
                                                        placeholder="Qty"
                                                        value={item.quantity}
                                                        onChange={(e) => updateItem(item.id, "quantity", parseFloat(e.target.value))}
                                                        className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50/50 text-sm text-center focus:ring-2 focus:ring-brand-500 focus:bg-white outline-none transition-all"
                                                        required
                                                        min="1"
                                                    />
                                                </div>
                                                <div className="w-32 relative">
                                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                                                    <input
                                                        type="number"
                                                        placeholder="Rate"
                                                        value={item.rate}
                                                        onChange={(e) => updateItem(item.id, "rate", parseFloat(e.target.value))}
                                                        className="w-full pl-7 pr-4 py-3 rounded-xl border border-gray-100 bg-gray-50/50 text-sm focus:ring-2 focus:ring-brand-500 focus:bg-white outline-none transition-all"
                                                        required
                                                        min="0"
                                                        step="0.01"
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(item.id)}
                                                    className="p-3 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-gray-50 flex justify-between items-end">
                                    <div>
                                        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
                                        <p className="text-sm text-gray-500 italic">Invoice status will be set to 'Sent' automatically.</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Total Amount</p>
                                        <p className="text-3xl font-bold text-gray-900">${calculateTotal().toFixed(2)}</p>
                                    </div>
                                </div>
                            </form>

                            <div className="p-6 bg-gray-50 flex justify-end space-x-3">
                                <Button variant="ghost" onClick={onClose} type="button">Cancel</Button>
                                <Button disabled={submitting} type="submit" onClick={handleSubmit} className="px-8 flex items-center space-x-2">
                                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <DollarSign className="w-4 h-4" />}
                                    <span>Create & Send Invoice</span>
                                </Button>
                            </div>
                        </Card>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
