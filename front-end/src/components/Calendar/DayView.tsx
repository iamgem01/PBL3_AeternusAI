import { useState, useEffect } from 'react';
import { Clock, MapPin, Plus, Sparkles, ChevronRight } from "@/components/icons";
import { motion, AnimatePresence } from 'framer-motion';

// --- Types ---
interface CalendarEvent {
    id: string;
    title: string;
    description?: string;
    startDate: string;
    endDate: string;
    allDay: boolean;
    color?: string;
    location?: string;
}

interface DayViewProps {
    currentDate: Date;
    events: CalendarEvent[];
    onEventClick: (eventId: string) => void;
    onTimeSlotClick?: (date: Date, hour: number) => void;
}

// --- Utilities ---
const cn = (...classes: any[]) => classes.filter(Boolean).join(' ');

const formatTime = (hour: number): string => {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:00 ${period}`;
};

const HOURS = Array.from({ length: 24 }, (_, i) => i);

// --- Sub-component: Current Time Line ---
const TimeIndicator = () => {
    const [top, setTop] = useState(0);

    useEffect(() => {
        const updatePosition = () => {
            const now = new Date();
            const minutes = now.getHours() * 60 + now.getMinutes();
            // 1 hour = 80px (min-h of slot)
            setTop((minutes / 60) * 80);
        };
        updatePosition();
        const interval = setInterval(updatePosition, 60000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div
            className="absolute left-0 right-0 z-30 flex items-center pointer-events-none"
            style={{ top: `${top}px` }}
        >
            <div className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)] -ml-1" />
            <div className="flex-1 h-[1.5px] bg-gradient-to-r from-rose-500/50 to-transparent" />
        </div>
    );
};


export const DayView = ({ currentDate, events, onEventClick, onTimeSlotClick }: DayViewProps) => {
    const [hoveredHour, setHoveredHour] = useState<number | null>(null);
    const today = new Date();
    const isToday = currentDate.toDateString() === today.toDateString();

    const allDayEvents = events.filter(e => e.allDay && new Date(e.startDate).toDateString() === currentDate.toDateString());

    const getEventsForHour = (hour: number): CalendarEvent[] => {
        return events.filter(event => {
            if (event.allDay) return false;
            const start = new Date(event.startDate);
            const end = new Date(event.endDate);
            const slotStart = new Date(currentDate);
            slotStart.setHours(hour, 0, 0, 0);
            const slotEnd = new Date(currentDate);
            slotEnd.setHours(hour, 59, 59, 999);
            return start <= slotEnd && end >= slotStart;
        });
    };

    return (
        <div className="h-full flex flex-col bg-transparent font-sans antialiased">
            {/* --- Sticky Header --- */}
            <div className="sticky top-0 z-40 px-8 py-6 bg-white/60 backdrop-blur-3xl border-b border-white shadow-[0_4px_30px_rgba(0,0,0,0.03)]">
                <div className="max-w-5xl mx-auto flex items-end justify-between">
                    <div className="space-y-1">
                        <h2 className="text-3xl font-extrabold text-slate-900 italic">
                            {currentDate.toLocaleDateString('en-US', { weekday: 'long' })}
                        </h2>
                        <p className="text-sm font-bold text-slate-400 uppercase ">
                            {currentDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </p>
                    </div>
                    {isToday && (
                        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-100 shadow-sm">
                            <Sparkles size={14} className="text-purple-500 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-600">Today</span>
                        </div>
                    )}
                </div>

                {/* All Day Events Section */}
                <AnimatePresence>
                    {allDayEvents.length > 0 && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            className="max-w-5xl mx-auto mt-6 pt-4 border-t border-slate-100"
                        >
                            <div className="flex flex-wrap gap-3">
                                {allDayEvents.map(event => (
                                    <button
                                        key={event.id}
                                        onClick={() => onEventClick(event.id)}
                                        className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all text-xs font-bold text-slate-600 italic"
                                    >
                                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: event.color || '#8b5cf6' }} />
                                        {event.title}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* --- Time Grid --- */}
            <div className="flex-1 overflow-y-auto px-8 py-10 custom-scrollbar relative">
                <div className="max-w-5xl mx-auto relative">
                    {/* Real-time Indicator Line */}
                    {isToday && <TimeIndicator />}

                    <div className="space-y-0">
                        {HOURS.map((hour) => {
                            const hourEvents = getEventsForHour(hour);
                            const isCurrentHour = isToday && hour === today.getHours();
                            const isHovered = hoveredHour === hour;

                            return (
                                <div
                                    key={hour}
                                    className="grid grid-cols-[100px_1fr] min-h-[80px] group/slot"
                                    onMouseEnter={() => setHoveredHour(hour)}
                                    onMouseLeave={() => setHoveredHour(null)}
                                >
                                    {/* Time Label */}
                                    <div className="relative py-4 pr-6 text-right">
                    <span className={cn(
                        "text-[13px] font-black tracking-tight transition-colors italic",
                        isCurrentHour ? "text-purple-600 scale-110 block" : "text-slate-300 group-hover/slot:text-slate-500"
                    )}>
                      {formatTime(hour)}
                    </span>
                                    </div>

                                    {/* Slot Content Area */}
                                    <div
                                        className={cn(
                                            "relative py-2 px-4 border-l transition-all duration-500",
                                            isCurrentHour ? "border-purple-200 bg-purple-50/20" : "border-slate-100 hover:bg-slate-50/40"
                                        )}
                                        onClick={() => onTimeSlotClick?.(currentDate, hour)}
                                    >
                                        {/* Add Button Hint */}
                                        {isHovered && hourEvents.length === 0 && (
                                            <motion.div
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="absolute inset-y-0 left-4 flex items-center pointer-events-none"
                                            >
                                                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-300">
                                                    <div className="p-1 bg-white rounded-lg shadow-sm border border-slate-100"><Plus size={12} /></div>
                                                    Draft Engagement
                                                </div>
                                            </motion.div>
                                        )}

                                        {/* Event Cards Stack */}
                                        <div className="space-y-3 relative z-10">
                                            {hourEvents.map((event) => (
                                                <motion.div
                                                    key={event.id}
                                                    layoutId={event.id}
                                                    whileHover={{ x: 6, backgroundColor: "rgba(255, 255, 255, 0.95)" }}
                                                    onClick={(e) => { e.stopPropagation(); onEventClick(event.id); }}
                                                    className="p-5 rounded-[2rem] bg-white/70 backdrop-blur-md border border-white shadow-[0_4px_20px_-5px_rgba(0,0,0,0.03)] cursor-pointer group/card flex items-center justify-between transition-all"
                                                >
                                                    <div className="flex items-center gap-5">
                                                        <div
                                                            className="w-1.5 h-10 rounded-full opacity-60"
                                                            style={{ backgroundColor: event.color || '#8b5cf6' }}
                                                        />
                                                        <div className="space-y-0.5">
                                                            <h4 className="text-[16px] font-bold text-slate-800 tracking-tight leading-none group-hover/card:text-purple-600 transition-colors italic">
                                                                {event.title}
                                                            </h4>
                                                            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-400">
                                                                <span className="flex items-center gap-1"><Clock size={12} className="text-slate-300" /> {new Date(event.startDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                                                {event.location && <span className="flex items-center gap-1"><MapPin size={12} className="text-slate-300" /> {event.location}</span>}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <ChevronRight size={16} className="text-slate-200 group-hover/card:text-purple-400 group-hover/card:translate-x-1 transition-all" />
                                                </motion.div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Bottom Spacer */}
            <div className="h-20" />
        </div>
    );
};