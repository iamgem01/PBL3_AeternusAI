import React, { useState, useEffect, useCallback } from "react";
import { X, Calendar, Clock, MapPin, AlignLeft, Trash2, Sparkles, Check } from "@/components/icons";
import { motion, AnimatePresence } from "framer-motion";

interface CalendarEvent {
    id: string;
    title: string;
    description?: string;
    startDate: string;
    endDate: string;
    allDay: boolean;
    color?: string;
    location?: string;
    noteId?: string;
}

interface CreateEventInput {
    title: string;
    description?: string;
    startDate: string;
    endDate: string;
    allDay: boolean;
    color: string;
    location?: string;
    noteId?: string;
}

interface EventModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (eventData: CreateEventInput) => Promise<void>;
    onDelete?: (eventId: string) => Promise<void>;
    event?: CalendarEvent | null;
    selectedDate?: Date;
}

const cn = (...classes: any[]) => classes.filter(Boolean).join(' ');

export const EventModal = ({
                               isOpen,
                               onClose,
                               onSave,
                               onDelete,
                               event,
                               selectedDate,
                           }: EventModalProps) => {
    const [formData, setFormData] = useState<CreateEventInput>({
        title: "",
        description: "",
        startDate: "",
        endDate: "",
        allDay: false,
        color: "#8b5cf6",
        location: "",
    });

    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const colors = [
        { value: "#8b5cf6", label: "Aura Purple" },
        { value: "#3B82F6", label: "Deep Sea" },
        { value: "#EC4899", label: "Pearl Pink" },
        { value: "#10B981", label: "Emerald" },
        { value: "#F59E0B", label: "Amber" },
        { value: "#EF4444", label: "Soft Red" },
    ];

    const formatDateTimeLocal = (date: Date | string): string => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        const hours = String(d.getHours()).padStart(2, "0");
        const minutes = String(d.getMinutes()).padStart(2, "0");
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    const initializeFormData = useCallback(() => {
        if (event) {
            setFormData({
                title: event.title,
                description: event.description || "",
                startDate: formatDateTimeLocal(event.startDate),
                endDate: formatDateTimeLocal(event.endDate),
                allDay: event.allDay,
                color: event.color || "#8b5cf6",
                location: event.location || "",
                noteId: event.noteId,
            });
        } else if (selectedDate) {
            const now = new Date();
            const start = new Date(selectedDate);
            start.setHours(now.getHours(), now.getMinutes(), 0, 0);
            const end = new Date(start);
            end.setHours(start.getHours() + 1, start.getMinutes(), 0, 0);

            setFormData({
                title: "",
                description: "",
                startDate: formatDateTimeLocal(start),
                endDate: formatDateTimeLocal(end),
                allDay: false,
                color: "#8b5cf6",
                location: "",
            });
        }
    }, [event, selectedDate]);

    useEffect(() => {
        if (isOpen) initializeFormData();
    }, [isOpen, initializeFormData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title.trim()) return;
        setIsSaving(true);
        try {
            await onSave(formData);
            onClose();
        } catch (error) {
            console.error(error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!event?.id || !onDelete) return;

        if (confirm("Confirm deletion? This action cannot be undone.")) {
            setIsDeleting(true);
            try {
                await onDelete(event.id);
                onClose();
            } catch (error) {
                console.error("Failed to delete event:", error);
            } finally {
                setIsDeleting(false);
            }
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 md:p-12">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-slate-900/10 backdrop-blur-sm"
                />

                {/* Modal Container */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 1.05, y: 10 }}
                    className="relative w-full max-w-2xl bg-white/80 backdrop-blur-3xl rounded-[3rem] border border-white shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col max-h-[90vh]"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-10 border-b border-slate-50 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-[0.03] rotate-12 -z-0"><Sparkles size={120} className="text-purple-600" /></div>
                        <div className="relative z-10">

                            <h2 className="text-4xl font-black text-slate-900 tracking-tighter  leading-none">
                                {event ? "Update Event" : "Create Event"}
                            </h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="relative z-10 p-4 hover:bg-slate-50 rounded-full transition-all text-slate-300 hover:text-slate-900"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    {/* Form Content */}
                    <form onSubmit={handleSubmit} className="p-10 space-y-8 overflow-y-auto custom-scrollbar flex-1">
                        {/* Title */}
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] pl-2">Name Title</label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder="Meeting or..."
                                className="w-full px-6 py-4 bg-slate-50/50 border border-slate-100 rounded-2xl text-slate-800 placeholder:text-slate-300 focus:ring-4 focus:ring-purple-500/5 focus:border-purple-200 outline-none transition-all font-semibold italic text-lg"
                                required
                            />
                        </div>

                        {/* Time Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] pl-2 flex items-center gap-2">
                                    <Calendar size={18} /> Start Time
                                </label>
                                <input
                                    type="datetime-local"
                                    value={formData.startDate}
                                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                    className="w-full px-6 py-4 bg-slate-50/50 border border-slate-100 rounded-2xl text-slate-600 focus:ring-4 focus:ring-purple-50 focus:border-purple-200 outline-none transition-all font-bold"
                                    required
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] pl-2 flex items-center gap-2">
                                    <Clock size={18} /> End Time
                                </label>
                                <input
                                    type="datetime-local"
                                    value={formData.endDate}
                                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                    className="w-full px-6 py-4 bg-slate-50/50 border border-slate-100 rounded-2xl text-slate-600 focus:ring-4 focus:ring-purple-50 focus:border-purple-200 outline-none transition-all font-bold"
                                    required
                                />
                            </div>
                        </div>

                        {/* Location & Options */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] pl-2 flex items-center gap-2">
                                    <MapPin size={18} /> Location
                                </label>
                                <input
                                    type="text"
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    placeholder="Where will this happen?"
                                    className="w-full px-6 py-4 bg-slate-50/50 border border-slate-100 rounded-2xl text-slate-600 placeholder:text-slate-300 focus:border-blue-200 outline-none transition-all font-semibold italic"
                                />
                            </div>

                            <label className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-slate-100 shadow-sm cursor-pointer hover:shadow-md transition-all group">
                                <div className="relative flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={formData.allDay}
                                        onChange={(e) => setFormData({ ...formData, allDay: e.target.checked })}
                                        className="w-5 h-5 rounded-lg border-slate-200 text-purple-600 focus:ring-purple-500/20"
                                    />
                                </div>
                                <span className="text-sm font-bold text-slate-500 group-hover:text-slate-900 transition-colors">All day event</span>
                            </label>
                        </div>

                        {/* Description */}
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] pl-2 flex items-center gap-2">
                                <AlignLeft size={18} /> Descriptive Metadata
                            </label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Log your agenda or important details..."
                                rows={3}
                                className="w-full px-6 py-5 bg-slate-50/50 border border-slate-100 rounded-2xl text-slate-600 placeholder:text-slate-300 focus:border-purple-200 outline-none resize-none transition-all font-medium leading-relaxed"
                            />
                        </div>

                        {/* Color Grid */}
                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] pl-2">Aura Identity</label>
                            <div className="flex gap-4 flex-wrap">
                                {colors.map(({ value, label }) => (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, color: value })}
                                        className={cn(
                                            "group relative w-10 h-10 rounded-2xl transition-all duration-500 shadow-sm overflow-hidden",
                                            formData.color === value ? "scale-125 shadow-lg ring-4 ring-white" : "hover:scale-110"
                                        )}
                                        style={{ backgroundColor: value }}
                                        title={label}
                                    >
                                        {formData.color === value && (
                                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute inset-0 flex items-center justify-center bg-white/20">
                                                <Check size={16} className="text-white" strokeWidth={4} />
                                            </motion.div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </form>

                    {/* Footer Actions */}
                    <div className="p-10 border-t border-slate-50 bg-slate-50/50 flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="w-full md:w-auto">
                            {event && onDelete && (
                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    disabled={isDeleting}
                                    className="flex items-center gap-2 px-8 py-3 text-rose-500 hover:bg-rose-50 rounded-full transition-all font-black text-[11px] uppercase tracking-widest disabled:opacity-50"
                                >
                                    <Trash2 size={16} /> {isDeleting ? "Deleting..." : "Delete"}
                                </button>
                            )}
                        </div>

                        <div className="flex gap-4 w-full md:w-auto">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 md:flex-none px-10 py-4 bg-white border border-slate-100 rounded-full text-slate-400 hover:text-slate-900 transition-all font-black text-[11px] uppercase tracking-widest shadow-sm"
                            >
                                Retreat
                            </button>
                            <button
                                type="submit"
                                onClick={handleSubmit}
                                disabled={isSaving || isDeleting || !formData.title.trim()}
                                className="flex-1 md:flex-none px-12 py-4  bg-[#EBD6FB]/80 text-violet-500 rounded-full transition-all font-black text-[11px] uppercase tracking-widest shadow-xl shadow-purple-200 hover:brightness-110 disabled:opacity-50"
                            >
                                {isSaving ? "Syncing..." : event ? "Update" : "Create"}
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};