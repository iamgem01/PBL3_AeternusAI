import React from "react";
import { Edit3, Clock } from "lucide-react";

interface HeaderProps {
    onToggleHistory: () => void;
    onTogglePersonalise?: () => void;
    currentChat?: string;
    hasMessages?: boolean;
    collapsed: boolean;
}

const Header: React.FC<HeaderProps> = ({
                                           onToggleHistory,
                                           onTogglePersonalise,
                                           currentChat,
                                           hasMessages,
                                           collapsed,
                                       }) => {
    return (
        <header
            className={`fixed top-0 right-0 flex items-center font-inter justify-between h-16 px-6 border-b border-white/40 bg-white/60 backdrop-blur-xl transition-all duration-300 ease-in-out
        ${collapsed
                ? "left-20 w-[calc(100%-5rem)]"   
                : "left-64 w-[calc(100%-16rem)]" 
            }`}
        >
            <div className="flex items-center gap-3">
                <button
                    onClick={onToggleHistory}
                    className="p-2.5 flex items-center gap-2 text-slate-500 hover:text-indigo-600 hover:bg-white/50 rounded-xl transition-all"
                    title="Chat history"
                >
                    <Clock size={20} />
                </button>

                {/* Status Indicator */}
                <div
                    className={`rounded-full bg-gradient-to-r from-blue-400 to-purple-400 transition-all duration-300 shadow-sm ${
                        hasMessages ? "w-2.5 h-2.5" : "w-2 h-2 opacity-50"
                    }`}
                />

                {hasMessages ? (
                    <span className="text-slate-800 font-medium animate-in fade-in slide-in-from-left-2">
            {currentChat || "Conversation"}
          </span>
                ) : (
                    <span className="font-bold font-gabarito text-lg bg-gradient-to-r from-slate-700 to-slate-500 bg-clip-text text-transparent">
            ChatAI
          </span>
                )}
            </div>

            <div className="flex items-center gap-2">
                {!hasMessages && onTogglePersonalise && (
                    <button
                        onClick={onTogglePersonalise}
                        className="group flex items-center gap-2 px-3 py-2 text-slate-500 hover:text-indigo-600 hover:bg-white/50 rounded-xl transition-all border border-transparent hover:border-white/50 hover:shadow-sm"
                        title="Personalize AI"
                    >
                        <Edit3 size={18} className="group-hover:scale-110 transition-transform" />
                        <span className="text-sm font-medium">Personalise</span>
                    </button>
                )}
            </div>
        </header>
    );
};

export default Header;