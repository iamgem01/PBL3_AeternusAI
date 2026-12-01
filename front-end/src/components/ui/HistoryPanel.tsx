import React, { useState } from "react";
import { X, Search, Trash2, MessageSquare, Plus } from "@/components/icons";
import type { Chat } from "./sidebar";

interface HistoryPanelProps {
    isOpen: boolean;
    onClose: () => void;
    chats: Chat[];
    onSelectChat: (id: number) => void;
    onDeleteChat: (id: number) => void;
    onNewChat: () => void;
    selectedChatId: number;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({
                                                       isOpen,
                                                       onClose,
                                                       chats,
                                                       onSelectChat,
                                                       onDeleteChat,
                                                       onNewChat,
                                                       selectedChatId,
                                                   }) => {
    const [searchQuery, setSearchQuery] = useState("");

    const filteredChats = chats.filter((chat) =>
        chat.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <>
            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 transition-opacity"
                    onClick={onClose}
                />
            )}

            {/* Panel */}
            <div className={`
                fixed left-0 top-0 h-full w-80 bg-white/90 backdrop-blur-2xl border-r border-white/50 z-50 
                transform transition-transform duration-300 ease-out shadow-2xl
                ${isOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
                <div className="flex flex-col h-full font-inter">

                    {/* Header */}
                    <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                        <h2 className="font-semibold text-slate-800 text-lg">Chat History</h2>
                        <button
                            onClick={onClose}
                            className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors text-slate-500"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* New Chat Button */}
                    <div className="p-4">
                        <button
                            onClick={onNewChat}
                            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium
                            bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600
                            text-white rounded-xl shadow-lg shadow-indigo-500/20 transition-all hover:-translate-y-0.5"
                        >
                            <Plus size={18} />
                            <span>New chat</span>
                        </button>
                    </div>

                    {/* Search */}
                    <div className="px-4 pb-2">
                        <div className="relative group">
                            <Search
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors"
                                size={16}
                            />
                            <input
                                type="text"
                                placeholder="Search conversations..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm
                                text-slate-800 placeholder:text-slate-400
                                focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            />
                        </div>
                    </div>

                    {/* Chat List */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-hide">
                        {filteredChats.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-40 text-center">
                                <MessageSquare size={32} className="text-slate-200 mb-2" />
                                <p className="text-slate-400 text-sm">
                                    {searchQuery ? "No chats found" : "No history yet"}
                                </p>
                            </div>
                        ) : (
                            filteredChats.map((chat) => (
                                <div
                                    key={chat.id}
                                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer group text-sm border border-transparent transition-all duration-200
                                    ${selectedChatId === chat.id
                                        ? "bg-indigo-50/80 border-indigo-100 text-indigo-900"
                                        : "hover:bg-slate-50 text-slate-700 hover:border-slate-100"
                                    }`}
                                    onClick={() => {
                                        onSelectChat(chat.id);
                                        onClose();
                                    }}
                                >
                                    <div className="flex items-center gap-3 flex-1 min-w-0">
                                        <MessageSquare size={16} className={selectedChatId === chat.id ? "text-indigo-500" : "text-slate-400"} />
                                        <span className="truncate font-medium">
                                            {chat.title}
                                        </span>
                                    </div>

                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDeleteChat(chat.id);
                                        }}
                                        className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-50 hover:text-red-500 rounded-lg transition-all text-slate-400"
                                        title="Delete chat"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default HistoryPanel;