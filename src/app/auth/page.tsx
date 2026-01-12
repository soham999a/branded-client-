"use client";

import { useState } from "react";
import { Header } from "@/components/common/Header";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { Heading } from "@/components/common/Typography";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { BackgroundAnimation } from "@/components/common/BackgroundAnimation";

export default function AuthPage() {
    const { signInWithGoogle } = useAuth();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleAuth = async (e: React.FormEvent) => {
        // ... (keep logic same)
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            if (isLogin) {
                await signInWithEmailAndPassword(auth, email, password);
                router.push("/dashboard");
            } else {
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                const user = userCredential.user;

                // Create user in Supabase
                const { error: sbError } = await supabase.from("users").insert([
                    { id: user.uid, email, name, role: "freelancer" }
                ]);

                if (sbError) throw sbError;

                // Create freelancer profile
                await supabase.from("freelancers").insert([
                    { user_id: user.uid, brand_name: name || "My Brand" }
                ]);

                router.push("/dashboard");
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Header />
            <div className="flex-grow relative">
                <BackgroundAnimation
                    src="/animations/pricing.mp4"
                    opacity={0.1}
                    overlayClassName="bg-gray-50/80"
                    containerClassName="absolute inset-0 w-full h-full"
                    fallbackColor="bg-gray-50"
                />
                <div className="relative z-20 min-h-full flex items-center justify-center p-4 py-32 md:py-20">
                    <Card className="max-w-md w-full shadow-premium-lg border-gray-100/50 backdrop-blur-sm bg-white/90 p-6 md:p-10 rounded-[2rem] md:rounded-[2.5rem]">
                        <div className="text-center mb-10">
                            <Heading level={2} className="text-3xl md:text-3xl font-black">{isLogin ? "Welcome back" : "Create your account"}</Heading>
                            <p className="text-gray-500 mt-3 font-medium">
                                {isLogin ? "Sign in to manage your clients" : "Start building your branded portal today"}
                            </p>
                        </div>

                        <form onSubmit={handleAuth} className="space-y-5 md:space-y-6">
                            {!isLogin && (
                                <div>
                                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-400 mb-2 ml-1">Full Name</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full h-12 md:h-14 px-5 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-medium text-gray-900"
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>
                            )}
                            <div>
                                <label className="block text-[11px] font-black uppercase tracking-wider text-gray-400 mb-2 ml-1">Email Address</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full h-12 md:h-14 px-5 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-medium text-gray-900"
                                    placeholder="you@example.com"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] font-black uppercase tracking-wider text-gray-400 mb-2 ml-1">Password</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full h-12 md:h-14 px-5 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-medium text-gray-900"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>

                            {error && <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-sm font-bold animate-in shake duration-300">{error}</div>}

                            <Button type="submit" className="w-full h-14 md:h-16 font-black text-lg bg-brand-600 hover:bg-brand-700 text-white rounded-2xl shadow-xl shadow-brand-500/20 active:scale-[0.98] transition-all" disabled={loading}>
                                {loading ? "Authenticating..." : (isLogin ? "Sign In" : "Get Started")}
                            </Button>
                        </form>

                        <div className="mt-8 md:mt-10">
                            <div className="relative mb-8">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-100"></div>
                                </div>
                                <div className="relative flex justify-center text-[11px] font-black uppercase tracking-[0.2em]">
                                    <span className="px-4 bg-white/50 backdrop-blur-sm text-gray-400">Or continue with</span>
                                </div>
                            </div>

                            <Button
                                variant="outline"
                                className="w-full h-14 md:h-16 flex items-center justify-center space-x-3 bg-white hover:bg-gray-50 border-gray-100 rounded-2xl transition-all shadow-sm active:scale-[0.98]"
                                onClick={async () => {
                                    setError("");
                                    try {
                                        await signInWithGoogle();
                                        router.push("/dashboard");
                                    } catch (err: any) {
                                        setError(err.message);
                                    }
                                }}
                            >
                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                    <path
                                        fill="#4285F4"
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                    />
                                    <path
                                        fill="#34A853"
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                    />
                                    <path
                                        fill="#FBBC05"
                                        d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z"
                                    />
                                    <path
                                        fill="#EA4335"
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                    />
                                </svg>
                                <span className="font-bold">Google account</span>
                            </Button>
                        </div>

                        <div className="mt-10 text-center border-t border-gray-50 pt-8">
                            <button
                                onClick={() => setIsLogin(!isLogin)}
                                className="text-sm font-black text-brand-600 hover:text-brand-700 transition-colors"
                            >
                                {isLogin ? "New to ClientPort? Create Account" : "Already an expert? Sign In"}
                            </button>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
