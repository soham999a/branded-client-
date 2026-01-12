"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
    onAuthStateChanged,
    User,
    signOut as firebaseSignOut,
    signInWithPopup
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { supabase } from "@/lib/supabase";

interface AuthContextType {
    user: User | null;
    loading: boolean;
    role: "freelancer" | "client" | null;
    signOut: () => Promise<void>;
    signInWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    role: null,
    signOut: async () => { },
    signInWithGoogle: async () => { },
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState<"freelancer" | "client" | null>(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setUser(user);

            if (user) {
                try {
                    // 1. Fetch user role from Supabase
                    const { data: userData, error: userError } = await supabase
                        .from("users")
                        .select("role")
                        .eq("id", user.uid)
                        .single();

                    if (userError && userError.code === "PGRST116") {
                        // User record missing in Supabase - Auto-create!
                        console.log("Supabase user missing. Auto-creating profile...");
                        await supabase.from("users").insert([
                            { id: user.uid, email: user.email, name: user.displayName, role: "freelancer" }
                        ]);
                        await supabase.from("freelancers").insert([
                            { user_id: user.uid, brand_name: user.displayName || "My Brand" }
                        ]);
                        setRole("freelancer");
                    } else if (userData) {
                        setRole(userData.role);

                        // 2. If freelancer, ensure freelancer profile exists (Auto-heal missing profiles)
                        if (userData.role === "freelancer") {
                            const { data: freelancerData, error: freelancerError } = await supabase
                                .from("freelancers")
                                .select("id")
                                .eq("user_id", user.uid)
                                .single();

                            if (freelancerError && freelancerError.code === "PGRST116") {
                                console.log("Freelancer profile missing. Auto-creating...");
                                await supabase.from("freelancers").insert([
                                    { user_id: user.uid, brand_name: user.displayName || "My Brand" }
                                ]);
                            }
                        }
                    }
                } catch (err) {
                    console.error("AuthContext sync error:", err);
                }
            } else {
                setRole(null);
            }

            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const signInWithGoogle = async () => {
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;

            // Check if user exists in Supabase
            const { data: userData, error: userError } = await supabase
                .from("users")
                .select("role")
                .eq("id", user.uid)
                .single();

            if (userError && userError.code === "PGRST116") {
                // If Google user doesn't exist, create them as a freelancer by default
                await supabase.from("users").insert([
                    { id: user.uid, email: user.email, name: user.displayName, role: "freelancer" }
                ]);
                await supabase.from("freelancers").insert([
                    { user_id: user.uid, brand_name: user.displayName || "My Brand" }
                ]);
            } else if (userData && userData.role === "freelancer") {
                // Ensure freelancer profile exists even if user record was there
                const { data: freelancerData, error: freelancerError } = await supabase
                    .from("freelancers")
                    .select("id")
                    .eq("user_id", user.uid)
                    .single();

                if (freelancerError && freelancerError.code === "PGRST116") {
                    await supabase.from("freelancers").insert([
                        { user_id: user.uid, brand_name: user.displayName || "My Brand" }
                    ]);
                }
            }
        } catch (error) {
            console.error("Google sign in error:", error);
            throw error;
        }
    };

    const signOut = async () => {
        await firebaseSignOut(auth);
    };

    return (
        <AuthContext.Provider value={{ user, loading, role, signOut, signInWithGoogle }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
