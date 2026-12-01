import { FileText,LayoutTemplate, CalendarHeart,ChevronRight,CalendarPlus } from "@/components/icons";
import RecentlyVisited from "./RecentlyVisited";
import LearnSection from "./LearnSection";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from '@/lib/utils';
import { getUpcomingEvents } from '@/services/calendarService';
import type { CalendarEvent } from '@/types/calendar';

export default function Dashboard() {
    const navigate = useNavigate();
    const BACKEND_URL = import.meta.env.VITE_USER_SERVICE_URL || "http://localhost:5000";

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good morning";
        if (hour < 18) return "Good afternoon";
        return "Good evening";
    };

    const getCurrentDate = () => {
        return new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const handleCreateEvent = () => {
        navigate('/calendar');
    };

    useEffect(() => {
        const checkRecentDocs = async () => {
            try {
                const res = await fetch(`${BACKEND_URL}/api/documents?limit=1`, {
                    credentials: "include"
                });
                if (res.ok) {
                    // Documents check - kept for reference
                } else {
                    // Handle error
                }
            } catch (error) {
                console.error("Failed to fetch documents", error);
            }
        };
        checkRecentDocs();
    }, []);

    const [upcomingEvents, setUpcomingEvents] = useState<CalendarEvent[] | null>(null);

    useEffect(() => {
        const fetchUpcoming = async () => {
            try {
                const events = await getUpcomingEvents(7);
                setUpcomingEvents(events);
            } catch (error) {
                console.error("Failed to fetch upcoming events", error);
                setUpcomingEvents([]);
            }
        };
        fetchUpcoming();
    }, []);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
    };

    return (
        <div className="h-full w-full overflow-y-auto bg-transparent px-6 py-8 md:px-10">
            <style>{`
                @keyframes gradient-x {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                .animate-gradient-text {
                    background-size: 200% 200%;
                    animation: gradient-x 3s ease infinite;
                }
            `}</style>

            <motion.div
                className="max-w-[1536px] mx-auto w-full"
                variants={container}
                initial="hidden"
                animate="show"
            >
                <motion.div variants={item} className="mb-10 pl-2">
                    <div className="inline-block relative">
                        <h1 className="text-4xl font-bold italic bg-gradient-to-r from-sky-400 via-violet-400 to-rose-400 animate-gradient-text bg-clip-text text-transparent mb-2 pb-1 tracking-tight">
                            {getGreeting()}
                        </h1>
                        <div className="h-1.5 w-1/2 bg-gradient-to-r from-sky-400 via-violet-400 to-rose-400 rounded-full animate-gradient-text absolute -bottom-2 left-0" />
                    </div>
                    <p className="text-base text-slate-500 mt-4 font-medium flex items-center gap-2">
                        {getCurrentDate()}
                    </p>
                </motion.div>

                <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                    {[
                        {
                            title: "New Document",
                            desc: "Start with a blank page",
                            icon: FileText,
                            bgColor: "bg-blue-50/60",
                            accent: "text-blue-500",
                            shadow: "shadow-blue-100",
                            action: () => navigate('/notes/new')
                        },
                        {
                            title: "From Template",
                            desc: "Quick start with structure",
                            icon: LayoutTemplate,
                            bgColor: "bg-purple-50/60",
                            accent: "text-purple-500",
                            shadow: "shadow-purple-100",
                            action: () => navigate('/template')
                        },
                        {
                            title: "Calendar",
                            desc: "View your schedule",
                            icon: CalendarHeart,
                            bgColor: "bg-pink-50/60",
                            accent: "text-pink-500",
                            shadow: "shadow-pink-100",
                            action: () => navigate('/calendar')
                        }
                    ].map((card, index) => (
                        <motion.button
                            key={index}
                            whileHover={{ y: -10, scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={card.action}
                            className="group relative h-52 w-full transition-all duration-500"
                        >
                            {/* Tab Folder */}
                            <div
                                className={cn(
                                    "absolute -top-[12px] left-0 h-10 w-28 z-0 rounded-t-2xl transition-colors duration-500 backdrop-blur-md border-t border-x border-white",
                                    card.bgColor
                                )}
                                style={{ clipPath: 'polygon(0% 100%, 12% 0%, 88% 0%, 100% 100%)' }}
                            />

                            {/* Thân Folder */}
                            <div className={cn(
                                "relative z-10 h-full w-full rounded-tr-[2.5rem] rounded-b-[2.5rem] p-8 text-left transition-all duration-500",
                                "bg-white/70 backdrop-blur-3xl border border-white flex flex-col justify-between",
                                "shadow-[0_20px_50px_-10px_rgba(0,0,0,0.03)] hover:shadow-xl group-hover:bg-white"
                            )}>
                                <div className="space-y-4">
                                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform duration-500 group-hover:scale-110 bg-white", card.shadow)}>
                                        <card.icon className={cn("w-7 h-7 stroke-[2.5px]", card.accent)} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-800 tracking-tight">{card.title}</h3>
                                        <p className="text-sm text-slate-400 font-medium">{card.desc}</p>
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center opacity-0 group-hover:opacity-100 group-hover:translate-x-0 translate-x-4 transition-all duration-500 border border-slate-100">
                                        <ChevronRight size={16} className={card.accent} />
                                    </div>
                                </div>
                            </div>
                        </motion.button>
                    ))}
                </motion.div>

                <section className="mb-10">
                        <RecentlyVisited />

                </section>

                <section className="mb-10">
                    <LearnSection />
                </section>

                <motion.section variants={item}>
                    <div className="flex items-center gap-3 mb-8 px-2">
                        <div className="w-1 h-6 bg-gradient-to-b from-pink-400 to-rose-500 rounded-full" />
                        <h2 className="text-lg font-semibold text-foreground">
                            Event Coming
                        </h2>                    </div>

                    <div className="relative group overflow-hidden bg-white/60 backdrop-blur-3xl border border-white rounded-[3.5rem] p-16 text-center shadow-sm">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-50/50 rounded-full -mr-20 -mt-20 blur-3xl opacity-50 group-hover:scale-110 transition-transform duration-1000" />
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-50/50 rounded-full -ml-20 -mb-20 blur-3xl opacity-50 group-hover:scale-110 transition-transform duration-1000" />

                        <div className="relative z-10 space-y-6">
                            {upcomingEvents && upcomingEvents.length > 0 ? (
                                <div className="space-y-6">
                                    <div className="flex flex-col items-center gap-4">
                                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-[2.5rem] bg-white shadow-xl mb-2 group-hover:rotate-6 transition-all duration-700">
                                            <CalendarHeart className="w-10 h-10 text-pink-500" />
                                        </div>
                                        <h4 className="text-xl font-bold text-slate-800 italic">Upcoming Events</h4>
                                    </div>

                                    <ul className="max-w-xl mx-auto space-y-4 text-left">
                                        {upcomingEvents.slice(0, 3).map((event) => (
                                            <li key={event.id} className="flex items-start justify-between gap-4 p-4 bg-white/80 rounded-2xl border border-white">
                                                <div>
                                                    <div className="text-sm text-slate-400">{new Date(event.startDate).toLocaleString()}</div>
                                                    <div className="text-md font-semibold text-slate-800">{event.title}</div>
                                                    {event.description && <div className="text-sm text-slate-400 mt-1">{event.description}</div>}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button onClick={() => navigate(`/calendar?event=${event.id}`)} className="text-sm font-medium text-pink-500 hover:underline">View</button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="pt-4 flex items-center justify-center gap-4">
                                        <button onClick={() => navigate('/calendar')} className="inline-flex items-center gap-3 px-6 py-3 bg-slate-950 text-white text-sm font-bold rounded-full hover:bg-slate-800 transition-all shadow-2xl shadow-slate-200 tracking-widest">
                                            View Calendar
                                        </button>
                                        <button onClick={handleCreateEvent} className="inline-flex items-center gap-3 px-6 py-3 border border-slate-100 text-sm font-bold rounded-full hover:bg-slate-50 transition-all">
                                            <CalendarPlus size={16} /> New
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-[2.5rem] bg-white shadow-xl mb-4 group-hover:rotate-6 transition-all duration-700">
                                        <CalendarHeart className="w-10 h-10 text-pink-500" />
                                    </div>
                                    <div className="space-y-2">
                                        <h4 className="text-xl font-bold text-slate-800 italic">No activities</h4>
                                        <p className="text-slate-400 font-medium max-w-sm mx-auto">Lịch trình của bạn đang rất thoáng. Hãy tận hưởng thời gian này hoặc bắt đầu dự án mới.</p>
                                    </div>
                                    <div className="pt-4">
                                        <button
                                            onClick={() => navigate('/calendar')}
                                            className="inline-flex items-center gap-3 px-12 py-4 bg-slate-950 text-white text-sm font-bold rounded-full hover:bg-slate-800 transition-all shadow-2xl shadow-slate-200 tracking-widest"
                                        >
                                            <CalendarPlus size={18} />
                                            Create Event
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </motion.section>


                <div className="h-12" />
            </motion.div>
            <style>{`
                @keyframes blob {
                    0% { transform: translate(0,0) scale(1); }
                    33% { transform: translate(30px,-50px) scale(1.05); }
                    66% { transform: translate(-20px,20px) scale(0.95); }
                    100% { transform: translate(0,0) scale(1); }
                }
                .animate-blob { animation: blob 15s infinite; }
                .animation-delay-4000 { animation-delay: 4s; }
                body { scroll-behavior: smooth; }
                * { -webkit-font-smoothing: antialiased; }
            `}</style>
        </div>
    );
}