import { Settings, Trash, LayoutPanelTop } from "@/components/icons";
import { UserMenu } from "./userpopup";
import { useNavigate } from "react-router-dom";

interface SidebarFooterProps {
    collapsed: boolean;
    onOpenTrashModal: () => void;
    onOpenSettingsModal: () => void;
}

export function SidebarFooter({ collapsed, onOpenTrashModal, onOpenSettingsModal }: SidebarFooterProps) {
    const navigate = useNavigate();

    const footerButtons = [
        {
            label: "Templates",
            icon: <LayoutPanelTop size={20} />,
            onClick: () => navigate('/template'),
            activeColor: "group-hover:text-purple-600",
            bgHover: "group-hover:bg-purple-50"
        },
        {
            label: "Settings",
            icon: <Settings size={20} />,
            onClick: onOpenSettingsModal,
            activeColor: "group-hover:text-slate-800",
            bgHover: "group-hover:bg-slate-100"
        },
        {
            label: "Trash",
            icon: <Trash size={20} />,
            onClick: onOpenTrashModal,
            activeColor: "group-hover:text-red-500",
            bgHover: "group-hover:bg-red-50"
        },
    ];

    return (
        <div className="pt-2 border-t border-white/40">
            {/* Footer Buttons */}
            <div className="space-y-1 mb-4">
                {footerButtons.map((btn) => (
                    <button
                        key={btn.label}
                        onClick={btn.onClick}
                        className={`flex items-center gap-3 w-full px-3 py-2.5 text-sm font-normal rounded-xl transition-all duration-200 group text-slate-500 hover:bg-violet-50 ${collapsed ? "justify-center" : ""}`}
                        title={collapsed ? btn.label : ''}
                    >
                        <span className={`shrink-0 transition-colors duration-200 ${btn.activeColor}`}>
                            {btn.icon}
                        </span>
                        {!collapsed && (
                            <span className={`font-normal text-sm transition-colors duration-200 ${btn.activeColor}`}>
                                {btn.label}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* User Menu - Avatar + User Info */}
            <div className={`transition-all duration-300 ${collapsed ? "flex justify-center" : ""}`}>
                <UserMenu collapsed={collapsed} />
            </div>
        </div>
    );
}