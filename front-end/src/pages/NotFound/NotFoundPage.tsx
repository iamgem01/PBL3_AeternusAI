import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Home, ArrowLeft, Sparkles } from "@/components/icons";
import { motion, useAnimation } from "framer-motion";

const DinoIcon = () => {
    const controls = useAnimation();
    const [isJumping, setIsJumping] = useState(false);
    const [legState, setLegState] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setLegState((prev) => (prev === 0 ? 1 : 0));
        }, 150);
        return () => clearInterval(interval);
    }, []);

    const handleJump = () => {
        if (!isJumping) {
            setIsJumping(true);
            controls.start({
                y: [0, -40, 0],
                rotate: [0, -5, 5, 0],
                transition: { duration: 0.6, ease: "easeInOut" }
            }).then(() => setIsJumping(false));
        }
    };

    return (
        <motion.svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-16 h-16 text-violet-600 cursor-pointer"
            animate={controls}
            onClick={handleJump}
            whileHover={{ scale: 1.1 }}
        >
            <path d="M20 6c0-1.1-.9-2-2-2h-1V3h-1v1h-2v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v1H5v2h1v1h1v1h1v1h1v1h1v-1h1v-1h1v-1h2v1h1v1h1v-2h-1v-1h-1v-1h2v1h1v1h1v-3h-1v-1h-1v-1h1v-1h1v-1h1v-1h1v-1h-1V6h-1z" />
            <rect x="8" y="19" width="2" height="2" className={legState === 0 ? "hidden" : "block"} />
            <rect x="12" y="19" width="2" height="2" className={legState === 1 ? "hidden" : "block"} />
            <circle cx="15" cy="5" r="0.5" fill="white" />
        </motion.svg>
    );
};

export default function NotFoundPage() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-[#F8FAFC] p-4 font-sans overflow-hidden relative">

            <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-0 mix-blend-overlay"
                 style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}>
            </div>

            <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-purple-200/40 rounded-full blur-[120px] animate-pulse mix-blend-multiply"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-blue-200/40 rounded-full blur-[120px] animate-pulse mix-blend-multiply" style={{ animationDelay: '2s' }}></div>
                <div className="absolute top-[20%] right-[20%] w-[30vw] h-[30vw] bg-pink-200/30 rounded-full blur-[100px] animate-pulse mix-blend-multiply" style={{ animationDelay: '4s' }}></div>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full max-w-2xl bg-white/60 backdrop-blur-3xl rounded-[3rem] shadow-[0_40px_100px_0px_rgba(0,0,0,0.05)] border border-white/40 overflow-hidden z-10 p-8 md:p-12 text-center"
            >
                <div className="mb-8 relative">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                        className="relative z-10"
                    >
                        <h1 className="text-[10rem] leading-none font-black font-gabarito bg-gradient-to-r from-violet-600 via-fuchsia-500 to-indigo-600 bg-clip-text text-transparent select-none drop-shadow-sm">
                            404
                        </h1>

                        <motion.div
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-md p-4 rounded-3xl shadow-xl border border-white/60 cursor-pointer"
                            whileHover={{ scale: 1.05, rotate: 2 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <DinoIcon />
                        </motion.div>
                    </motion.div>

                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-violet-200/50 rounded-full blur-[80px] -z-10"></div>
                </div>

                <div className="mb-10 space-y-3">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight">
                        Page Not Found
                    </h2>
                    <p className="text-lg text-slate-500 font-medium leading-relaxed max-w-md mx-auto">
                        The page you're looking for doesn't exist or has been moved to another universe.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-10">
                    <Link
                        to="/"
                        className="relative group px-8 py-4 bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white font-bold text-lg rounded-2xl shadow-[0_10px_30px_-10px_rgba(139,92,246,0.5)] hover:shadow-[0_20px_40px_-15px_rgba(139,92,246,0.6)] hover:scale-105 transition-all duration-300 flex items-center gap-2"
                    >
                        <Home size={20} />
                        <span>Go to Home</span>
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#A78BFA] to-[#818CF8] opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 -z-10"></div>
                    </Link>

                    <button
                        onClick={() => navigate(-1)}
                        className="px-8 py-4 bg-white hover:bg-slate-50 text-slate-600 font-bold text-lg rounded-2xl border border-slate-200 hover:border-violet-200 transition-all duration-300 flex items-center gap-2 shadow-sm hover:shadow-md"
                    >
                        <ArrowLeft size={20} />
                        <span>Go Back</span>
                    </button>
                </div>

                <div className="pt-8 border-t border-slate-200/50">
                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4 flex items-center justify-center gap-2">
                        <Sparkles size={14} /> Helpful Links
                    </h3>
                    <div className="flex flex-wrap gap-2 justify-center">
                        {[
                            { label: "Homepage", path: "/" },
                            { label: "Aeternus AI", path: "/ai" },
                            { label: "Login", path: "/login" },
                            { label: "Sign Up", path: "/signup" }
                        ].map((link, index) => (
                            <Link
                                key={index}
                                to={link.path}
                                className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-50 hover:bg-violet-50 hover:text-violet-600 rounded-xl transition-colors border border-transparent hover:border-violet-100"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </div>

            </motion.div>

            <div className="absolute bottom-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                © 2024 Aeternus
            </div>
        </div>
    );
}