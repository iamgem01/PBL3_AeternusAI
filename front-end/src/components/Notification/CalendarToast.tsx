import { useEffect, useState, useCallback } from "react";
import { X, Calendar, MapPin } from "@/components/icons";
import { useNavigate } from "react-router-dom";
import {
    getAllNotifications,
    markAsRead,
} from "@/services/notificationService";
import { playNotificationSound } from "@/utils/soundNotification.ts";
import type { Notification } from "@/types/notification";

interface ToastNotification extends Notification {
    show: boolean;
}

export default function CalendarToast() {
    const navigate = useNavigate();
    const [toasts, setToasts] = useState<ToastNotification[]>([]);
    // const [lastCheckedTime, setLastCheckedTime] = useState(0);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [displayedNotifications, setDisplayedNotifications] = useState<
        Set<string>
    >(new Set());

    useEffect(() => {
        const user = localStorage.getItem("user");
        setIsAuthenticated(!!user);
    }, []);

    const checkForNewNotifications = useCallback(async () => {
        if (!isAuthenticated) return;

        try {
            console.log("🔍 Checking for calendar notifications...");

            const notifications = await getAllNotifications({
                limit: 10,
                isRead: false,
                type: ["CALENDAR_REMINDER"],
            });

            console.log(
                `📬 Found ${notifications.length} unread calendar notifications`
            );

            // Lọc ra thông báo chưa hiển thị (dùng Set để tránh duplicate)
            const newNotifications = notifications.filter((notif) => {
                return !displayedNotifications.has(notif.id);
            });

            if (newNotifications.length > 0) {
                console.log(
                    `🔔 Found ${newNotifications.length} NEW notifications to display`
                );

                setDisplayedNotifications((prev) => {
                    const newSet = new Set(prev);
                    newNotifications.forEach((n) => newSet.add(n.id));
                    return newSet;
                });

                newNotifications.forEach((notif, index) => {
                    setTimeout(() => {
                        setToasts((prev) => [...prev, { ...notif, show: true }]);

                        // Phát âm thanh
                        if (notif.sound && notif.sound !== "none") {
                            playNotificationSound(notif.sound);
                        } else {
                            playNotificationSound("reminder");
                        }
                    }, index * 300); // Stagger animations
                });
            }
        } catch (error) {
            console.error("Error checking notifications:", error);
        }
    }, [isAuthenticated, displayedNotifications]);

    // Polling cho thông báo mới
    useEffect(() => {
        if (!isAuthenticated) return;

        // Check ngay lập tức
        checkForNewNotifications();

        // Sau đó check mỗi 5 giây
        const interval = setInterval(checkForNewNotifications, 5000);

        return () => clearInterval(interval);
    }, [checkForNewNotifications]);

    const handleClose = async (notificationId: string) => {
        // Đánh dấu đã đọc
        try {
            await markAsRead(notificationId);
        } catch (error) {
            console.error("Error marking notification as read:", error);
        }

        // Animation hide
        setToasts((prev) =>
            prev.map((t) => (t.id === notificationId ? { ...t, show: false } : t))
        );

        // Remove sau animation
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== notificationId));
        }, 300);
    };

    const handleClick = async (notification: ToastNotification) => {
        await handleClose(notification.id);

        if (notification.actions?.[0]?.url) {
            navigate(notification.actions[0].url);
        } else {
            navigate("/calendar");
        }
    };

    useEffect(() => {
        toasts.forEach((toast) => {
            if (toast.show) {
                const timer = setTimeout(() => {
                    handleClose(toast.id);
                }, 10000);

                return () => clearTimeout(timer);
            }
        });
    }, [toasts]);

    if (toasts.length === 0) return null;

    return (
        <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none">
            {toasts.map((toast, index) => {
                const isUrgent = toast.priority === "urgent";
                const is5Min = toast.metadata?.reminderType === "5min";

                return (
                    <div
                        key={toast.id}
                        className={`pointer-events-auto transform transition-all duration-300 ${
                            toast.show
                                ? "translate-x-0 opacity-100"
                                : "translate-x-[400px] opacity-0"
                        }`}
                        style={{
                            transitionDelay: `${index * 50}ms`,
                        }}
                    >
                        <div
                            onClick={() => handleClick(toast)}
                            className={`
                relative w-96 bg-white rounded-2xl shadow-2xl border-2 cursor-pointer
                ${
                                isUrgent
                                    ? "border-red-400 bg-gradient-to-br from-red-50 to-orange-50"
                                    : "border-blue-400 bg-gradient-to-br from-blue-50 to-purple-50"
                            }
                hover:shadow-3xl transform hover:scale-[1.02] transition-all
                overflow-hidden
              `}
                        >
                            {/* Animated Border Effect */}
                            <div
                                className={`absolute inset-0 opacity-20 ${
                                    isUrgent ? "bg-red-500" : "bg-blue-500"
                                } animate-pulse`}
                            />

                            {/* Content */}
                            <div className="relative p-4">
                                <div className="flex items-start gap-3">
                                    {/* Icon */}
                                    <div
                                        className={`
                    flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center
                    ${
                                            isUrgent
                                                ? "bg-red-500 shadow-lg shadow-red-500/50"
                                                : "bg-blue-500 shadow-lg shadow-blue-500/50"
                                        }
                    animate-bounce
                  `}
                                    >
                                        <Calendar className="text-white" size={24} />
                                    </div>

                                    {/* Text Content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2 mb-2">
                                            <h3
                                                className={`font-bold text-base ${
                                                    isUrgent ? "text-red-900" : "text-blue-900"
                                                }`}
                                            >
                                                {is5Min ? "⏰ Sắp bắt đầu!" : "🔔 Nhắc nhở"}
                                            </h3>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleClose(toast.id);
                                                }}
                                                className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
                                            >
                                                <X size={18} />
                                            </button>
                                        </div>

                                        <p className="text-sm font-semibold text-gray-900 mb-1">
                                            {toast.metadata?.eventTitle || "Sự kiện"}
                                        </p>

                                        <p className="text-xs text-gray-600 mb-2">
                                            {toast.message}
                                        </p>

                                        {toast.metadata?.location && (
                                            <div className="flex items-center gap-1 text-xs text-gray-500">
                                                <MapPin size={12} />
                                                <span>{toast.metadata.location}</span>
                                            </div>
                                        )}

                                        {/* Time badge */}
                                        <div
                                            className={`
                      inline-block mt-2 px-2.5 py-1 rounded-full text-xs font-bold
                      ${
                                                isUrgent
                                                    ? "bg-red-500 text-white"
                                                    : "bg-blue-500 text-white"
                                            }
                    `}
                                        >
                                            {is5Min ? "Còn 5 phút" : "Còn 15 phút"}
                                        </div>
                                    </div>
                                </div>

                                {/* Progress bar for auto-dismiss */}
                                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200">
                                    <div
                                        className={`h-full ${
                                            isUrgent ? "bg-red-500" : "bg-blue-500"
                                        }`}
                                        style={{
                                            animation: "shrink 10s linear forwards",
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}

            <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
        </div>
    );
}
