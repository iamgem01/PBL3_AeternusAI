import type { Dispatch, SetStateAction } from "react";
import SidebarMainButtons from "./sidebarfeatures";
import SidebarTeamspace from "./sidebarteamspace";
import { SidebarFooter } from "./sidebarfooter";
import { Menu, PencilLine, ChevronLeft } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TrashModal from "@/components/ui/Trash/TrashModal";
import SettingsModal from "@/components/ui/Settings/SettingModal";

interface SidebarProps {
    collapsed: boolean;
    setCollapsed: Dispatch<SetStateAction<boolean>>;
}

export default function Sidebar({ collapsed, setCollapsed }: SidebarProps) {
    const [isTrashModalOpen, setIsTrashModalOpen] = useState(false);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
    const navigate = useNavigate();

    const openTrashModal = () => setIsTrashModalOpen(true);
    const closeTrashModal = () => setIsTrashModalOpen(false);
    const openSettingsModal = () => setIsSettingsModalOpen(true);
    const closeSettingsModal = () => setIsSettingsModalOpen(false);

    return (
        <>
            <div
                className={`fixed top-4 left-4 z-50 transition-all duration-300 ${
                    collapsed ? "opacity-100 scale-100" : "opacity-0 scale-0 pointer-events-none"
                }`}
            >
                <button
                    onClick={() => setCollapsed(false)}
                    className="p-2.5 bg-white/80 backdrop-blur-md border border-white/60 rounded-xl shadow-lg hover:bg-white text-slate-600 hover:text-indigo-600 transition-all"
                >
                    <Menu size={20} />
                </button>
            </div>

            {/* SIDEBAR CHÍNH */}
            <div
                className={`fixed top-0 left-0 h-screen flex flex-col justify-between font-inter 
                bg-white/60 backdrop-blur-2xl border-r border-white/50 shadow-2xl shadow-purple-500/10 z-40
                transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1)
                ${collapsed ? "-translate-x-full w-0 opacity-0" : "translate-x-0 w-[250px] opacity-100"}`} // SỬA: w-72 -> w-[250px]
            >
                {/* Header */}
                <div className="flex items-center justify-between p-5 pb-2">
                    <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap">
                        <span className="font-bold font-gabarito text-2xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent pl-1">
                            Aeternus
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => navigate('/notes/new')}
                            className="p-2 rounded-xl hover:bg-white/60 text-slate-500 hover:text-indigo-600 transition-all"
                            title="Add note"
                        >
                            <PencilLine size={20} />
                        </button>
                        <button
                            className="p-2 rounded-xl hover:bg-white/60 text-slate-500 hover:text-indigo-600 transition-all"
                            onClick={() => setCollapsed(true)}
                        >
                            <ChevronLeft size={20} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="px-3 mt-2 space-y-1">
                    <SidebarMainButtons collapsed={collapsed} />
                </div>

                <div className="flex flex-col flex-1 overflow-y-auto mt-4 px-3 scrollbar-hide">
                    <SidebarTeamspace collapsed={collapsed} />
                </div>

                {/* Footer */}
                <div className="px-3 pb-6 pt-2">
                    <SidebarFooter
                        collapsed={collapsed}
                        onOpenTrashModal={openTrashModal}
                        onOpenSettingsModal={openSettingsModal}
                    />
                </div>
            </div>

            <TrashModal isOpen={isTrashModalOpen} onClose={closeTrashModal} />
            <SettingsModal isOpen={isSettingsModalOpen} onClose={closeSettingsModal} />
        </>
    );
}