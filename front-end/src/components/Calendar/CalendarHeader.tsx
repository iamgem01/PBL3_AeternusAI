const NOTIFICATION_SERVICE_URL = (import.meta.env.VITE_NOTIFICATION_SERVICE_URL || "http://localhost:5004").replace(/\/+$/, "");
import { useState, useEffect } from 'react';
import {
    ChevronLeft,
    ChevronRight,
    Plus,
    Sparkles,
    Bell,
    Clock,
    CheckCircle2,
    MoreHorizontal
} from "@/components/icons";
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

type ViewType = 'month' | 'week' | 'day' | 'agenda';

interface Notification {
    _id: string;
    title: string;
    message: string;
    type: string;
    priority: string;
    isRead: boolean;
    createdAt: string;
    icon?: string;
}

interface CalendarHeaderProps {
    currentDate: Date;
    viewType: ViewType;
    onPrevious: () => void;
    onNext: () => void;
    onToday: () => void;
    onViewChange: (view: ViewType) => void;
    onCreateEvent: () => void;
}

export const CalendarHeader = ({
                                   currentDate,
                                   viewType,
                                   onPrevious,
                                   onNext,
                                   onToday,
                                   onViewChange,
                                   onCreateEvent,
                               }: CalendarHeaderProps) => {
    const [isNotifyOpen, setIsNotifyOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                // Get userId từ localStorage giống như notificationService
                const userData = localStorage.getItem('user');
                if (!userData) {
                    console.warn('⚠️ No user data in localStorage');
                    return;
                }

                const user = JSON.parse(userData);
                const userId = user.id;

                if (!userId) {
                    console.warn('⚠️ No userId in user object:', user);
                    return;
                }

                console.log('🔔 Fetching notifications for userId:', userId);

                const response = await fetch(`${NOTIFICATION_SERVICE_URL}/api/notifications?limit=10`, {
                    headers: {
                        'x-user-id': userId,
                    },
                    credentials: 'include',
                });

                console.log('📬 Notification API response status:', response.status);

                if (response.ok) {
                    const data = await response.json();
                    const notifs = data.notifications || [];
                    console.log('📨 Notifications received:', notifs.length, notifs);
                    setNotifications(notifs);
                    // Count unread notifications
                    const unread = notifs.filter((n: Notification) => !n.isRead).length;
                    setUnreadCount(unread);
                } else {
                    console.error('❌ Failed to fetch notifications:', response.status, await response.text());
                }
            } catch (error) {
                console.error('❌ Failed to fetch notifications:', error);
            }
        };

        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000); // Poll every 30 seconds
        return () => clearInterval(interval);
    }, []);

    const getNotificationIcon = (type: string) => {
        const iconMap: Record<string, typeof Sparkles> = {
            'CALENDAR_REMINDER': Clock,
            'CALENDAR_EVENT_CREATED': CheckCircle2,
            'CALENDAR_EVENT_UPDATED': Clock,
            'CALENDAR_EVENT_CANCELLED': CheckCircle2,
            'NOTE_SHARED': Sparkles,
            'TASK_ASSIGNED': CheckCircle2,
            'TASK_DUE_SOON': Clock,
        };
        return iconMap[type] || Sparkles;
    };

    const getNotificationColor = (priority: string) => {
        const colorMap: Record<string, { color: string; bg: string }> = {
            'urgent': { color: 'text-red-500', bg: 'bg-red-50' },
            'high': { color: 'text-orange-500', bg: 'bg-orange-50' },
            'medium': { color: 'text-blue-500', bg: 'bg-blue-50' },
            'low': { color: 'text-emerald-500', bg: 'bg-emerald-50' },
        };
        return colorMap[priority] || { color: 'text-blue-500', bg: 'bg-blue-50' };
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const handleClearAll = async () => {
        try {
            const userData = localStorage.getItem('user');
            if (!userData) return;
            const user = JSON.parse(userData);
            const userId = user.id;
            if (!userId) return;

            // Archive all notifications
            for (const notif of notifications) {
                await fetch(`${NOTIFICATION_SERVICE_URL}/api/notifications/${notif._id}`, {
                    method: 'DELETE',
                    headers: {
                        'x-user-id': userId,
                    },
                    credentials: 'include',
                });
            }

            // Refresh notifications
            setNotifications([]);
            setUnreadCount(0);
            setIsNotifyOpen(false);
        } catch (error) {
            console.error('Failed to clear notifications:', error);
        }
    };

    const handleMarkAsRead = async (notifId: string) => {
        try {
            const userData = localStorage.getItem('user');
            if (!userData) return;
            const user = JSON.parse(userData);
            const userId = user.id;
            if (!userId) return;

            await fetch(`${NOTIFICATION_SERVICE_URL}/api/notifications/${notifId}/read`, {
                method: 'PUT',
                headers: {
                    'x-user-id': userId,
                },
                credentials: 'include',
            });

            // Update local state
            setNotifications(prev =>
                prev.map(n => n._id === notifId ? { ...n, isRead: true } : n)
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    };

    const handleTestNotification = async () => {
        try {
            const userData = localStorage.getItem('user');
            if (!userData) {
                alert('⚠️ No user data found. Please log in first.');
                return;
            }
            const user = JSON.parse(userData);
            const userId = user.id;
            if (!userId) {
                alert('⚠️ No userId found. Please log in first.');
                return;
            }

            console.log('🧪 Creating test notification for userId:', userId);

            const response = await fetch(`${NOTIFICATION_SERVICE_URL}/api/notifications`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-user-id': userId,
                },
                credentials: 'include',
                body: JSON.stringify({
                    title: 'Test Notification',
                    message: 'This is a test notification to verify the notification system is working.',
                    type: 'SYSTEM_UPDATE',
                    priority: 'medium',
                }),
            });

            console.log('📮 Create notification response:', response.status);

            if (response.ok) {
                const data = await response.json();
                console.log('✅ Test notification created:', data);
                // Refresh notifications
                setTimeout(() => {
                    const fetchNotifications = async () => {
                        const notifResponse = await fetch(`${NOTIFICATION_SERVICE_URL}/api/notifications?limit=10`, {
                            headers: { 'x-user-id': userId },
                            credentials: 'include',
                        });
                        if (notifResponse.ok) {
                            const notifData = await notifResponse.json();
                            setNotifications(notifData.notifications || []);
                            const unread = (notifData.notifications || []).filter((n: Notification) => !n.isRead).length;
                            setUnreadCount(unread);
                        }
                    };
                    fetchNotifications();
                }, 500);
            } else {
                alert('❌ Failed to create test notification: ' + response.status);
                console.error('Failed response:', await response.text());
            }
        } catch (error) {
            alert('❌ Error: ' + (error as Error).message);
            console.error('Error creating test notification:', error);
        }
    };

    const getTitle = () => {
        const month = currentDate.toLocaleDateString('en-US', { month: 'long' });
        const year = currentDate.getFullYear();
        return { month, year };
    };

    const { month, year } = getTitle();
    const views: ViewType[] = ['month', 'week', 'day', 'agenda'];

    return (
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 py-2 px-4">

            <div className="flex items-center gap-6">
                <div className="flex items-center p-4  ">
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.8 }}
                        onClick={onPrevious}
                        className="p-2.5 hover:bg-white rounded-2xl text-slate-400 hover:text-slate-900 transition-all border border-slate-100 hover:border-slate-100"
                    >
                        <ChevronLeft size={20} strokeWidth={2.5} />
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.8 }}
                        onClick={onNext}
                        className="p-2.5 hover:bg-white rounded-2xl text-slate-400 hover:text-slate-900 transition-all border border-slate-100 hover:border-slate-100"
                    >
                        <ChevronRight size={20} strokeWidth={2.5} />
                    </motion.button>
                </div>

                {/* Date Display */}
                <div className="flex items-baseline gap-2">
                    <h1 className="text-3xl font-sans font-extrabold text-slate-900 tracking-tighter leading-none">
                        {month}
                    </h1>
                    <span className="text-3xl font-sans font-light text-slate-300 tracking-tighter">{year}</span>
                </div>

                {/* Muted Today Button */}
                <motion.button
                    whileHover={{ x: 3 }}
                    onClick={onToday}
                    className="text-3xl font-bold text-slate-300 hover:text-purple-500 transition-all px-4 py-2 rounded-xl hover:bg-purple-50/50"
                >
                    Today
                </motion.button>
            </div>

            <div className="flex p-1.5 bg-slate-100/50  backdrop-blur-xl rounded-[2rem] border border-white/80 shadow-inner relative w-full max-w-md">
                {views.map((view) => {
                    const isActive = viewType === view;
                    return (
                        <button
                            key={view}
                            onClick={() => onViewChange(view)}
                            className={`
                flex-1 relative z-10 py-2.5 text-[12px] font-gabarito font-black tracking-[0.2em] transition-colors duration-500
                ${isActive ? 'text-slate-600' : 'text-slate-400 hover:text-slate-400'}
              `}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute inset-0 bg-white rounded-[1.5rem] shadow-[0_10px_25px_-5px_rgba(0,0,0,0.05)] border border-slate-100"
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                />
                            )}
                            <span className="relative z-20">{view}</span>
                        </button>
                    );
                })}
            </div>

            <div className="flex items-center gap-4">
                <motion.button
                    whileHover={{ y: -4, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onCreateEvent}
                    className="flex items-center gap-3 bg-[#EBD6FB]/80 backdrop-blur-md hover:bg-[#687FE5] text-[#000000] px-10 py-3 rounded-[1.5rem] font-black text-sm transition-all border border-white shadow-[0_15px_30px_-10px_rgba(180,240,255,0.5)]"
                >
                    <div className="p-1.5 bg-white rounded-xl shadow-sm"><Plus size={16} strokeWidth={4} /></div>
                    <span className="tracking-tight italic">New event</span>
                </motion.button>

                <div className="relative">
                    <motion.button
                        whileHover={{ rotate: 15 }}
                        onClick={() => setIsNotifyOpen(!isNotifyOpen)}
                        className={`p-4 rounded-full transition-all relative border ${
                            isNotifyOpen
                                ? 'bg-white border-purple-100 shadow-xl text-purple-600'
                                : 'bg-white/60 border-transparent text-slate-400 hover:text-slate-900 shadow-sm'
                        }`}
                    >
                        <Bell size={22} />
                        {unreadCount > 0 && (
                            <>
                                <span className="absolute top-3.5 right-3.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white animate-pulse" />
                                <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center border-2 border-white">
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </span>
                            </>
                        )}
                    </motion.button>

                    <AnimatePresence>
                        {isNotifyOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: 20, scale: 0.95, filter: 'blur(10px)' }}
                                animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                                exit={{ opacity: 0, y: 15, scale: 0.98, filter: 'blur(10px)' }}
                                className="absolute right-0 mt-5 w-[360px] bg-white/80 backdrop-blur-2xl border border-white rounded-[3rem] shadow-[0_30px_100px_-20px_rgba(0,0,0,0.15)] z-[100] overflow-hidden"
                            >
                                <div className="p-8 pb-4 border-b border-slate-50 flex items-center justify-between">
                                    <h4 className="text-xl font-bold text-slate-900 italic">Notifications</h4>
                                    <div className="flex gap-1">
                                        <button onClick={handleTestNotification} className="p-2 hover:bg-blue-50 rounded-full text-blue-400 hover:text-blue-600 transition-colors text-xs" title="Test notification"><span>🧪</span></button>
                                        <button className="p-2 hover:bg-slate-50 rounded-full text-slate-300 transition-colors"><MoreHorizontal size={18} /></button>
                                    </div>
                                </div>

                                <div className="p-4 space-y-2 max-h-[400px] overflow-y-auto">
                                    {notifications.length > 0 ? (
                                        notifications.map((notif, i) => {
                                            const NotificationIcon = getNotificationIcon(notif.type);
                                            const { color, bg } = getNotificationColor(notif.priority);
                                            return (
                                                <motion.div
                                                    key={notif._id}
                                                    initial={{ x: 20, opacity: 0 }}
                                                    animate={{ x: 0, opacity: 1 }}
                                                    transition={{ delay: i * 0.1 }}
                                                    onClick={() => !notif.isRead && handleMarkAsRead(notif._id)}
                                                    className={cn("flex items-center gap-5 p-5 rounded-[2rem] hover:bg-white hover:shadow-md transition-all cursor-pointer group", !notif.isRead && 'bg-blue-50/30 border-l-4 border-blue-400')}
                                                >
                                                    <div className={cn("p-3 rounded-2xl transition-transform group-hover:scale-110 shadow-sm", bg, color)}>
                                                        <NotificationIcon size={20} />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-[15px] font-bold text-slate-800 leading-tight mb-1">{notif.title}</p>
                                                        <p className="text-[12px] text-slate-500 font-medium leading-snug mb-1 line-clamp-2">{notif.message}</p>
                                                        <p className="text-[11px] text-slate-400 font-medium uppercase tracking-widest">{formatTime(notif.createdAt)}</p>
                                                    </div>
                                                    {!notif.isRead && <div className="w-2 h-2 bg-blue-500 rounded-full" />}
                                                </motion.div>
                                            );
                                        })
                                    ) : (
                                        <div className="text-center py-12">
                                            <Bell size={32} className="mx-auto text-slate-300 mb-3 opacity-50" />
                                            <p className="text-slate-400 font-medium">No notifications</p>
                                        </div>
                                    )}
                                </div>

                                <div className="p-6 bg-slate-50/50 text-center border-t border-slate-100">
                                    <button onClick={handleClearAll} className="text-xs font-black uppercase tracking-[0.3em] text-purple-400 hover:text-purple-600 transition-colors">
                                        Clear all
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};