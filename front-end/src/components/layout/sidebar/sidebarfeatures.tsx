import { Home, Sparkles, Search } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import NotificationPopup from "@/components/Notification/NotificationPopup";

interface SidebarMainButtonsProps {
    collapsed: boolean;
}

export default function SidebarMainButtons({
                                               collapsed,
                                           }: SidebarMainButtonsProps) {
    const location = useLocation();

    const buttons = [
        { label: "Home", icon: <Home size={20} />, path: "/home" },
        { label: "Aeternus AI", icon: <Sparkles size={20} />, path: "/ai" },
        { label: "Search", icon: <Search size={20} />, path: "/search" },
    ];

    return (
        <div className="flex flex-col gap-1.5">
            {buttons.map((btn) => {
                const isActive = location.pathname === btn.path;
                return (
                    <Link
                        key={btn.label}
                        to={btn.path}
                        className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl transition-all duration-300 group relative overflow-hidden ${
                            isActive
                                ? "bg-white/80 text-indigo-600 shadow-sm font-semibold"
                                : "text-slate-500 hover:bg-white/50 hover:text-indigo-600 hover:shadow-sm"
                        } ${collapsed ? "justify-center" : ""}`}
                        title={collapsed ? btn.label : ""}
                    >
                        {/* Active Indicator (chỉ hiện khi mở rộng) */}
                        {isActive && !collapsed && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-indigo-500 rounded-r-full" />
                        )}

                        <span className={`transition-colors duration-300 ${isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-indigo-500"}`}>
              {btn.icon}
            </span>

                        {!collapsed && (
                            <span className="whitespace-nowrap transition-opacity duration-300">
                {btn.label}
              </span>
                        )}
                    </Link>
                );
            })}

            {/* Notification Popup */}
            <div className={`px-1 ${collapsed ? "flex justify-center" : ""}`}>
                <NotificationPopup collapsed={collapsed} />
            </div>
        </div>
    );
}