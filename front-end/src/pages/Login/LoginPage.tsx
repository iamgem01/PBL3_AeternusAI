import React, { useState, useEffect } from 'react';
import {
    BookOpen, Sparkles, Rocket, Users, ArrowRight, Globe,
    Terminal, Check, GraduationCap, Target, BrainCircuit,
    Stars, Zap, Coffee, Lightbulb, Library, ShieldCheck,
    Briefcase, PenTool, Palette, Heart, ChevronRight,
    Lock, ChevronLeft
} from "@/components/icons";
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from "react-router-dom";

const cn = (...classes: any[]) => classes.filter(Boolean).join(' ');
const BACKEND_URL = import.meta.env.VITE_USER_SERVICE_URL || "http://localhost:5000";

const GoogleIcon = () => (
    <svg viewBox="0 0 48 48" className="w-6 h-6 mr-3">
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
    </svg>
);

const Button = ({ children, variant = 'default', size = 'md', className = '', ...props }: any) => {
    const base = "relative inline-flex items-center justify-center font-bold transition-all duration-500 active:scale-[0.98] rounded-2xl overflow-hidden group/btn disabled:opacity-70 disabled:cursor-not-allowed";
    const variants: any = {
        default: "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-[0_10px_30px_-10px_rgba(79,70,229,0.5)] hover:shadow-[0_20px_40px_-15px_rgba(79,70,229,0.6)]",
        secondary: "bg-slate-900 text-white hover:bg-slate-800",
        outline: "border border-slate-200 bg-white/80 backdrop-blur-sm hover:border-violet-300 text-slate-700 hover:text-violet-700 hover:bg-white",
        ghost: "hover:bg-purple-50 text-purple-600",
    };
    const sizes: any = {
        sm: "h-10 px-6 text-xs",
        md: "h-14 px-8 text-base",
        lg: "h-16 px-10 text-lg",
    };
    return (
        <button className={cn(base, variants[variant], sizes[size], className)} {...props}>
            <span className="relative z-10 flex items-center gap-3">{children}</span>
            {variant === 'outline' && (
                <div className="absolute inset-0 bg-gradient-to-r from-violet-50/0 via-violet-50/50 to-violet-50/0 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-1000" />
            )}
        </button>
    );
};

// Animation Variants
const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.2
        }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { type: "spring", stiffness: 300, damping: 24 }
    }
};

const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const authStatus = params.get("auth");
        const errorParam = params.get("error");

        if (authStatus === "success") {
            setLoading(true);
            verifyAuth();
            window.history.replaceState({}, document.title, "/login");
        } else if (errorParam) {
            console.error("Login error:", errorParam);
            setError(getErrorMessage(errorParam));
            setLoading(false);
            window.history.replaceState({}, document.title, "/login");
        }
    }, [navigate]);

    const getErrorMessage = (errorCode: string): string => {
        const errorMessages: Record<string, string> = {
            authentication_failed: "Authentication failed. Please try again.",
            token_creation_failed: "Failed to create session. Please try again.",
            no_email: "No email found in Google account.",
            user_exists: "An account with this email already exists.",
        };
        return errorMessages[errorCode] || "An unexpected error occurred.";
    };

    const verifyAuth = async () => {
        try {
            const response = await fetch(`${BACKEND_URL}/api/auth/me`, {
                credentials: "include",
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem("user", JSON.stringify(data.user));

                // Redirect based on onboarding status
                if (data.user.hasCompletedOnboarding) {
                    navigate("/home");
                } else {
                    navigate("/onboarding");
                }
            } else {
                throw new Error("Authentication failed");
            }
        } catch (error) {
            console.error("Verify auth error:", error);
            setError("Failed to verify account. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = () => {
        setError("");
        setLoading(true);
        window.location.href = `${BACKEND_URL}/api/auth/google`;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white z-[300] relative">
                <div className="text-center">
                    <div className="relative mx-auto">
                        <div className="absolute inset-0 border-4 border-violet-200 rounded-full animate-pulse"></div>
                        <div className="absolute inset-0 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <BookOpen className="w-8 h-8 text-violet-600" />
                        </div>
                    </div>
                    <p className="text-xl font-bold text-slate-700 tracking-tight animate-pulse">Accessing Aeternus...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen font-sans grid grid-rows-[auto_1fr_auto] bg-white relative overflow-hidden selection:bg-violet-200 selection:text-violet-900">

            <div className="absolute inset-0 overflow-hidden z-0 pointer-events-none">
                <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}></div>

                <div className="absolute top-[10%] left-[15%] w-[60vw] h-[60vw] bg-blue-400/20 rounded-full blur-[100px] animate-float mix-blend-multiply"></div>
                <div className="absolute bottom-[10%] right-[15%] w-[60vw] h-[60vw] bg-purple-400/20 rounded-full blur-[100px] animate-float animation-delay-2000 mix-blend-multiply"></div>
                <div className="absolute top-[40%] right-[30%] w-[30vw] h-[30vw] bg-pink-300/30 rounded-full blur-[80px] animate-pulse mix-blend-multiply"></div>
            </div>

            {/* Header */}
            <header className="pt-8 px-8 md:px-16 w-full relative z-10">
                <nav className="w-full flex justify-between items-center h-16 bg-white/60 backdrop-blur-xl border border-white/40 rounded-2xl px-8 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] transition-all hover:shadow-[0_8px_30px_-10px_rgba(0,0,0,0.08)]">
                    <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate("/")}>
                        <div className="bg-gradient-to-br from-slate-900 to-gray-900 p-2.5 rounded-xl shadow-lg shadow-violet-500/30 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                            <BookOpen className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-2xl font-bold tracking-tight text-slate-800">Aeternus</span>
                    </div>
                    <button className="text-[11px] font-bold text-slate-500 hover:text-violet-600 transition-colors uppercase tracking-[0.2em]">V1.0</button>
                </nav>
            </header>

            {/* Main Content */}
            <main className="w-full h-full flex items-center justify-center relative z-10">
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="w-full grid lg:grid-cols-2 gap-16 xl:gap-32 items-center px-8 md:px-16 lg:px-24"
                >

                    <motion.div variants={itemVariants} className="relative group w-full max-w-xl mx-auto lg:mr-0 lg:ml-auto">
                        <div className="absolute -inset-1 bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 rounded-[2.5rem] blur-lg opacity-30 group-hover:opacity-60 transition-opacity duration-700 animate-tilt"></div>

                        <div className="relative bg-white/80 backdrop-blur-2xl p-12 rounded-[2rem] border border-white/60 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] transition-shadow duration-500">
                            <div className="space-y-8">
                                <div className="text-center space-y-3">
                                    <h2 className="text-4xl font-black text-slate-900 tracking-tight">Welcome Back</h2>
                                    <p className="text-slate-500 font-medium text-base">Sign in to continue your journey.</p>
                                </div>

                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                                        className="p-4 bg-red-50/80 border border-red-100 rounded-2xl text-red-600 text-xs font-bold text-center flex items-center justify-center gap-2"
                                    >
                                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
                                        {error}
                                    </motion.div>
                                )}

                                <div className="space-y-6">
                                    <Button
                                        variant="outline"
                                        size="md"
                                        className="w-full h-16 text-base font-bold shadow-sm"
                                        onClick={handleGoogleLogin}
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <div className="animate-spin rounded-full h-5 w-5 border-2 border-violet-500 border-t-transparent"></div>
                                                <span className="text-slate-600">Redirecting...</span>
                                            </>
                                        ) : (
                                            <>
                                                <GoogleIcon />
                                                <span className="text-slate-700">Sign in with Google</span>
                                            </>
                                        )}
                                    </Button>

                                    <div className="relative flex items-center justify-center py-2">
                                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
                                        <span className="relative px-4 bg-white/0 backdrop-blur-xl text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Secure Access</span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 rounded-2xl bg-slate-50/50 border border-slate-100 flex flex-col gap-2 items-center text-center hover:bg-white transition-colors">
                                            <Lock size={18} className="text-violet-500" />
                                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider leading-none">Encrypted</p>
                                        </div>
                                        <div className="p-4 rounded-2xl bg-slate-50/50 border border-slate-100 flex flex-col gap-2 items-center text-center hover:bg-white transition-colors">
                                            <ShieldCheck size={18} className="text-emerald-500" />
                                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider leading-none">Private</p>
                                        </div>
                                    </div>
                                </div>

                                <p className="text-center text-xs font-semibold text-slate-400">
                                    New here? <Link to="/signup" className="text-violet-600 hover:text-violet-700 font-bold hover:underline underline-offset-2 transition-colors">Create an account</Link>
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div variants={itemVariants} className="space-y-12 w-full max-w-xl mx-auto lg:ml-0 lg:mr-auto lg:pl-8">
                        <div className="space-y-6 text-center lg:text-left">
                            <h3 className="text-6xl lg:text-7xl font-bold tracking-tighter leading-[1.05] text-slate-900">
                                Access your <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-fuchsia-500 to-indigo-600 animate-gradient-x">digital brain.</span>
                            </h3>
                            <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-lg mx-auto lg:mx-0">
                                Resume your work, connect new ideas, and continue building your legacy with Aeternus.
                            </p>
                        </div>
                        <div className="grid gap-6">
                            {[
                                { icon: Rocket, title: 'Pick Up Where You Left Off', desc: 'Your workspace is exactly as you left it.' },
                                { icon: Sparkles, title: 'AI Assistant Ready', desc: 'Neural AI is standing by to assist you.' },
                                { icon: Users, title: 'Team Updates', desc: 'Check what your team has been working on.' }
                            ].map((f, i) => (
                                <motion.div
                                    key={i}
                                    whileHover={{ x: 10, backgroundColor: "rgba(255, 255, 255, 0.8)" }}
                                    className="group flex items-start gap-6 p-4 rounded-2xl transition-all cursor-default"
                                >
                                    <div className="p-3.5 bg-white rounded-2xl shadow-md shadow-slate-100 border border-slate-50 group-hover:scale-110 group-hover:shadow-violet-200/50 transition-all duration-300">
                                        <f.icon className="text-violet-600" size={22} />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-lg font-bold text-slate-800">{f.title}</h4>
                                        <p className="text-sm text-slate-500 font-medium leading-relaxed">{f.desc}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </motion.div>
            </main>

            <style>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    33% { transform: translateY(-20px) rotate(2deg); }
                    66% { transform: translateY(10px) rotate(-2deg); }
                }
                .animate-float { animation: float 12s ease-in-out infinite; }
                .animation-delay-2000 { animation-delay: 4s; }
                
                @keyframes gradient-x {
                    0%, 100% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                }
                .animate-gradient-x {
                    background-size: 200% 200%;
                    animation: gradient-x 5s ease infinite;
                }
            `}</style>
        </div>
    );
};

export default LoginPage;