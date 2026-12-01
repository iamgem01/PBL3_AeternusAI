import type { Dispatch, SetStateAction } from "react";
import SidebarMainButtons from "./sidebarfeatures";
import SidebarTeamspace from "./sidebarteamspace";
import { SidebarFooter } from "./sidebarfooter";
import { Menu, Plus, ChevronLeft } from "@/components/icons";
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
                    aria-label="Open sidebar"
                    onClick={() => setCollapsed(false)}
                    className="p-2.5 bg-white/80 backdrop-blur-md border border-white/60 rounded-xl shadow-lg hover:bg-white text-slate-600 hover:text-indigo-600 transition-all"
                >
                    <Menu size={20} />
                </button>
            </div>

            {/* SIDEBAR CHÍNH */}
            <aside
                aria-label="Main navigation"
                aria-hidden={collapsed}
                inert={collapsed}
                className={`app-sidebar fixed top-0 left-0 h-dvh min-h-0 flex flex-col justify-between font-inter
                bg-[#fbfaff]/95 backdrop-blur-xl border-r border-violet-100/70 shadow-[1px_0_12px_rgba(80,65,120,0.025)] z-40
                transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1)
                ${collapsed ? "-translate-x-full opacity-0 pointer-events-none" : "translate-x-0 opacity-100"} w-[var(--sidebar-width)]`} // SỬA: w-72 -> w-[250px]
            >
                {/* Header */}
                <div className="flex shrink-0 items-center justify-between gap-1 px-4 pt-4 pb-2">
                    <div className="flex min-w-0 items-center gap-2 overflow-hidden whitespace-nowrap">
                        <span className="font-semibold font-gabarito text-[22px] bg-gradient-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent pl-1">
                            Aeternus
                        </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                        <button
                            className="p-2 rounded-xl hover:bg-white/60 text-slate-500 hover:text-indigo-600 transition-all"
                            aria-label="Close sidebar"
                            onClick={() => setCollapsed(true)}
                        >
                            <ChevronLeft size={20} />
                        </button>
                    </div>
                </div>

                <div className="shrink-0 px-3 pt-3 pb-2">
                    <button
                        type="button"
                        onClick={() => navigate('/notes/new')}
                        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#7562bb] px-3 py-3 text-sm font-medium text-white shadow-sm shadow-violet-900/5 transition-colors hover:bg-[#6856ac] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                    >
                        <Plus size={20} className="shrink-0" />
                        Create new note
                    </button>
                </div>

                {/* Content */}
                <div className="shrink-0 px-3 mt-2 space-y-1">
                    <SidebarMainButtons collapsed={collapsed} />
                </div>

                <div className="flex min-h-0 flex-col flex-1 overflow-y-auto mt-4 px-3 scrollbar-hide">
                    <SidebarTeamspace collapsed={collapsed} />
                </div>

                {/* Footer */}
                <div className="shrink-0 px-3 pb-4 pt-2">
                    <SidebarFooter
                        collapsed={collapsed}
                        onOpenTrashModal={openTrashModal}
                        onOpenSettingsModal={openSettingsModal}
                    />
                </div>
            </aside>

            <TrashModal isOpen={isTrashModalOpen} onClose={closeTrashModal} />
            <SettingsModal isOpen={isSettingsModalOpen} onClose={closeSettingsModal} />
        </>
    );
}