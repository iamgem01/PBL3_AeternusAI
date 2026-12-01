"use client";

import {
ArrowRight,
BookOpen,
Briefcase,
Check,
ChevronLeft,
Coffee,
GraduationCap,
Heart,
Library,
Lightbulb,
Palette,PenTool,
Stars,
Target,
Terminal,
Zap
} from "@/components/icons";
import { AnimatePresence,motion } from "framer-motion";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const cn = (...classes: any[]) => classes.filter(Boolean).join(' ');
const BACKEND_URL = import.meta.env.VITE_USER_SERVICE_URL || "http://localhost:5000";


const Button = ({ children, onClick, disabled, className }: any) => {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={cn(
                "relative group px-8 py-3 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white font-bold text-lg shadow-[0_10px_20px_-10px_rgba(139,92,246,0.5)] hover:shadow-[0_20px_40px_-15px_rgba(139,92,246,0.6)] hover:scale-105 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed",
                className
            )}
        >
            <span className="flex items-center gap-2 relative z-10">
                {children}
            </span>
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#818CF8] opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 -z-0"></div>
        </button>
    );
};

const OnboardingStepWrapper = ({ title, description, children, onNext, onPrev, step, nextText = "Get Started", loading = false, showSkip = true }: any) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 1.05, y: -20 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-[95vw] h-[90vh] max-w-[1600px] bg-white/60 backdrop-blur-3xl rounded-[2.5rem] shadow-[0_40px_100px_0px_rgba(0,0,0,0.05)] border border-white/40 flex flex-col overflow-hidden z-10"
    >
        <div className="absolute inset-0 pointer-events-none -z-0 overflow-hidden">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-100/60 rounded-full blur-[100px] animate-pulse"></div>

            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/60 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }}></div>

            <div className="absolute bottom-[-15%] left-[5%] w-[35%] h-[35%] bg-pink-100/50 rounded-full blur-[90px] animate-pulse" style={{ animationDelay: '2s' }}></div>

            <div className="absolute bottom-[-20%] left-[40%] w-[30%] h-[30%] bg-teal-50/50 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '3s' }}></div>
        </div>

        <div className="flex flex-col h-full w-full p-6 md:p-10 relative z-10">

            <div className="w-full flex justify-between items-center flex-none mb-2 md:mb-6">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div className="bg-[#8B5CF6]/10 p-2 rounded-xl backdrop-blur-md border border-[#8B5CF6]/20">
                            <BookOpen size={20} className="text-[#8B5CF6]" />
                        </div>
                        <span className="text-[#8B5CF6] font-bold text-xl tracking-tight">Aeternus</span>
                    </div>
                    <div className="h-6 w-[1px] bg-slate-300/50 hidden md:block"></div>
                    <div className="flex gap-2">
                        {[1, 2, 3, 4].map((i) => (
                            <div
                                key={i}
                                className={cn(
                                    "h-1.5 rounded-full transition-all duration-500",
                                    i === step ? "w-12 bg-[#8B5CF6]" : "w-2 bg-slate-300/50"
                                )}
                            />
                        ))}
                    </div>
                </div>
                {showSkip && (
                    <button onClick={onNext} className="text-slate-500 hover:text-[#8B5CF6] font-semibold text-sm uppercase tracking-wider transition-colors">
                        Skip
                    </button>
                )}
            </div>

            <div className="flex-1 w-full flex flex-col items-center justify-center text-center min-h-0 overflow-y-auto scrollbar-hide py-2">

                <div className="w-full flex justify-center items-center mb-6 shrink-0 scale-90 md:scale-95 origin-center">
                    {children}
                </div>

                <div className="max-w-3xl space-y-3 shrink-0 px-4">
                    <h1 className="text-3xl md:text-5xl font-bold text-slate-800 tracking-tight pb-1 leading-tight drop-shadow-sm">
                        {title}
                    </h1>
                    <p className="text-base md:text-lg text-slate-500 font-medium leading-relaxed max-w-2xl mx-auto">
                        {description}
                    </p>
                </div>
            </div>

            <div className="w-full flex justify-between items-center border-t border-slate-200/50 pt-4 mt-2 flex-none">
                <div className="w-32">
                    {step > 1 && (
                        <button onClick={onPrev} className="flex items-center gap-2 text-slate-500 hover:text-[#8B5CF6] font-bold text-base transition-colors px-4 py-2 rounded-lg hover:bg-[#8B5CF6]/5">
                            <ChevronLeft size={20} /> Back
                        </button>
                    )}
                </div>

                <Button onClick={onNext} disabled={loading} className="min-w-[160px] py-2.5 text-base shadow-xl shadow-[#8B5CF6]/20">
                    {loading ? "Processing..." : nextText}
                    {!loading && <ArrowRight className="w-5 h-5" />}
                </Button>
            </div>
        </div>
    </motion.div>
);


export default function OnboardingForm() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        role: "",
        goal: "",
        persona: ""
    });

    const handleCompleteOnboarding = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${BACKEND_URL}/api/users/complete-onboarding`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ onboardingData: formData }),
                credentials: "include",
            });

            if (!res.ok) throw new Error("Failed to save onboarding preferences");

            const storedUser = localStorage.getItem("user");
            if (storedUser) {
                const user = JSON.parse(storedUser);
                user.hasCompletedOnboarding = true;
                localStorage.setItem("user", JSON.stringify(user));
            }

            navigate("/home");
        } catch (error) {
            console.error(error);
            navigate("/home");
        } finally {
            setLoading(false);
        }
    };

    const handleNext = () => (step < 4 ? setStep(step + 1) : handleCompleteOnboarding());
    const handleBack = () => (step > 1 ? setStep(step - 1) : null);
    const updateFormData = (key: string, value: string) => setFormData(p => ({ ...p, [key]: value }));

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-[#F8FAFC] p-4 font-sans overflow-hidden relative">

            <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-0 mix-blend-overlay"
                 style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}>
            </div>

            <AnimatePresence mode="wait">

                {step === 1 && (
                    <OnboardingStepWrapper
                        key="step1" step={1} totalSteps={4}
                        title="Welcome to Aeternus"
                        description="Your AI-powered workspace for capturing ideas, organizing thoughts, and building knowledge that lasts forever."
                        onNext={handleNext}
                        nextText="Get Started"
                    >
                        <div className="w-32 h-32 bg-gradient-to-br from-[#8B5CF6] to-[#3B82F6] rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-purple-500/30 mb-4 animate-float ring-4 ring-white/50">
                            <BookOpen size={64} className="text-white" />
                        </div>
                    </OnboardingStepWrapper>
                )}

                {step === 2 && (
                    <OnboardingStepWrapper
                        key="step2" step={2} totalSteps={4}
                        title="What defines you?"
                        description="Help us tailor your workspace by selecting your primary role."
                        onNext={handleNext} onPrev={handleBack}
                        nextText="Next Step"
                    >
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 w-full max-w-5xl">
                            {[
                                { icon: GraduationCap, text: 'Student', id: 'student' },
                                { icon: Briefcase, text: 'Professional', id: 'business' },
                                { icon: Palette, text: 'Creative', id: 'creative' },
                                { icon: PenTool, text: 'Writer', id: 'writer' },
                                { icon: Terminal, text: 'Developer', id: 'tech' },
                                { icon: Heart, text: 'Explorer', id: 'personal' }
                            ].map(item => (
                                <button
                                    key={item.id}
                                    onClick={() => updateFormData('role', item.id)}
                                    className={cn(
                                        "h-32 rounded-[2rem] border transition-all flex flex-col items-center justify-center gap-3 hover:-translate-y-2 group bg-white/50 hover:bg-white",
                                        formData.role === item.id
                                            ? "border-[#8B5CF6] bg-white shadow-xl shadow-purple-500/20 ring-2 ring-[#8B5CF6]/20"
                                            : "border-white/60 hover:border-[#8B5CF6]/50 hover:shadow-lg"
                                    )}
                                >
                                    <div className={cn("p-2.5 rounded-2xl transition-colors", formData.role === item.id ? "bg-[#8B5CF6] text-white" : "bg-slate-100 text-slate-500 group-hover:bg-[#8B5CF6]/10 group-hover:text-[#8B5CF6]")}>
                                        <item.icon size={28} />
                                    </div>
                                    <span className={cn("font-bold text-base tracking-wide transition-colors", formData.role === item.id ? "text-[#8B5CF6]" : "text-slate-600")}>{item.text}</span>
                                </button>
                            ))}
                        </div>
                    </OnboardingStepWrapper>
                )}

                {step === 3 && (
                    <OnboardingStepWrapper
                        key="step3" step={3} totalSteps={4}
                        title="Your main focus?"
                        description="We'll prioritize features that help you achieve this goal."
                        onNext={handleNext} onPrev={handleBack}
                        nextText="Next Step"
                    >
                        <div className="grid md:grid-cols-3 gap-6 w-full max-w-6xl">
                            {[
                                { icon: Target, title: "Knowledge Base", desc: "Build a second brain." },
                                { icon: Library, title: "Project Work", desc: "Manage tasks & teams." },
                                { icon: Stars, title: "Content Creation", desc: "Write & brainstorm with AI." }
                            ].map((goal, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => updateFormData('goal', goal.title)}
                                    className={cn(
                                        "relative p-6 rounded-[2rem] border transition-all text-left flex flex-col justify-between h-60 hover:-translate-y-2 hover:shadow-xl group bg-white/50 hover:bg-white",
                                        formData.goal === goal.title
                                            ? "border-[#8B5CF6] bg-white shadow-xl shadow-purple-500/20 ring-2 ring-[#8B5CF6]/20"
                                            : "border-white/60 hover:border-[#8B5CF6]/50"
                                    )}
                                >
                                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-3 transition-colors", formData.goal === goal.title ? "bg-[#8B5CF6] text-white shadow-lg shadow-[#8B5CF6]/30" : "bg-slate-100 text-slate-500 group-hover:bg-[#8B5CF6]/10 group-hover:text-[#8B5CF6]")}>
                                        <goal.icon size={28} />
                                    </div>
                                    <div>
                                        <h3 className={cn("text-xl font-bold mb-1 tracking-tight", formData.goal === goal.title ? "text-[#8B5CF6]" : "text-slate-800")}>{goal.title}</h3>
                                        <p className="text-base text-slate-500 font-medium">{goal.desc}</p>
                                    </div>
                                    {formData.goal === goal.title && <div className="absolute top-6 right-6 text-[#8B5CF6] bg-[#8B5CF6]/10 p-2 rounded-full"><Check size={18} strokeWidth={3} /></div>}
                                </button>
                            ))}
                        </div>
                    </OnboardingStepWrapper>
                )}

                {step === 4 && (
                    <OnboardingStepWrapper
                        key="step4" step={4} totalSteps={4}
                        title="AI Personality"
                        description="Choose how you want your AI companion to interact with you."
                        onNext={handleNext} onPrev={handleBack}
                        nextText="Finish Setup"
                        loading={loading}
                    >
                        <div className="grid md:grid-cols-3 gap-6 w-full max-w-6xl">
                            {[
                                { icon: Zap, title: "Efficient", desc: "Direct, concise, and fast." },
                                { icon: Coffee, title: "Detailed", desc: "Structured and thorough." },
                                { icon: Lightbulb, title: "Creative", desc: "Inspiring and open-ended." }
                            ].map((persona, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => updateFormData('persona', persona.title)}
                                    className={cn(
                                        "relative p-6 rounded-[2rem] border transition-all text-left flex flex-col justify-between h-60 hover:-translate-y-2 hover:shadow-xl group bg-white/50 hover:bg-white",
                                        formData.persona === persona.title
                                            ? "border-blue-500 bg-white shadow-xl shadow-blue-500/20 ring-2 ring-blue-500/20"
                                            : "border-white/60 hover:border-blue-400/50"
                                    )}
                                >
                                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-3 transition-colors", formData.persona === persona.title ? "bg-blue-500 text-white shadow-lg shadow-blue-500/30" : "bg-slate-100 text-slate-500 group-hover:bg-blue-500/10 group-hover:text-blue-500")}>
                                        <persona.icon size={28} />
                                    </div>
                                    <div>
                                        <h3 className={cn("text-xl font-bold mb-1 tracking-tight", formData.persona === persona.title ? "text-blue-600" : "text-slate-800")}>{persona.title}</h3>
                                        <p className="text-base text-slate-500 font-medium">{persona.desc}</p>
                                    </div>
                                    {formData.persona === persona.title && <div className="absolute top-6 right-6 text-blue-600 bg-blue-500/10 p-2 rounded-full"><Check size={18} strokeWidth={3} /></div>}
                                </button>
                            ))}
                        </div>
                    </OnboardingStepWrapper>
                )}
            </AnimatePresence>

            <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .scrollbar-hide::-webkit-scrollbar {
            display: none;
        }
        .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }
      `}</style>
        </div>
    );
}