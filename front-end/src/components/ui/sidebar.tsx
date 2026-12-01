import { Plus,Search,Trash2 } from "@/components/icons";
import React,{ useState } from "react";

export interface FileAttachment {
    name: string;
    url: string;
    type: string;
    size?: number;
}

export interface MessageItem {
    id: string | number; // Updated to support UUID string or number
    text: string;
    isUser: boolean;
    timestamp: Date;
    attachments?: {
        name: string;
        url: string;
        type: string;
        size?: number;
    }[];
    metadata?: any;
    contextUsed?: string;
    notesUsed?: Array<{
        id: string;
        title: string;
    }>;
    filesUsed?: Array<{
        name: string;
        type: string;
        size?: number;
    }>;
}

export interface Chat {
    id: number;
    title: string;
    messages: MessageItem[];
}

interface SidebarProps {
    isOpen: boolean;
    chats: Chat[];
    onSelectChat: (id: number) => void;
    onDeleteChat: (id: number) => void;
    onNewChat: () => void;
    selectedChatId: number;
    setCollapsed?: (collapsed: boolean) => void; // Optional prop if needed for state lifting
    collapsed?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({
                                             isOpen, // Note: In ChatPage this maps to !collapsed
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
        <div
            className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 transition-all duration-300 ease-in-out z-40 ${
                isOpen ? "w-[250px] translate-x-0" : "w-[250px] -translate-x-full"
            } overflow-hidden`}
        >
            <div className="flex flex-col h-full bg-slate-50/50">
                <div className="p-4 border-b border-gray-100 bg-white">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-bold text-lg text-slate-800 tracking-tight">Aeternus History</h2>
                    </div>

                    <button
                        onClick={onNewChat}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-black text-white rounded-xl hover:bg-gray-800 transition-all shadow-sm active:scale-95 mb-4 group"
                    >
                        <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300"/>
                        <span className="font-medium text-sm">Cuộc trò chuyện mới</span>
                    </button>

                    <div className="relative group">
                        <Search
                            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors"
                            size={16}
                        />
                        <input
                            type="text"
                            placeholder="Tìm kiếm..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-gray-100 text-slate-700 text-sm placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all border border-transparent focus:border-blue-200"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 scrollbar-thin scrollbar-thumb-gray-200 hover:scrollbar-thumb-gray-300">
                    <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">Gần đây</div>
                    {filteredChats.map((chat) => (
                        <div
                            key={chat.id}
                            className={`flex items-center justify-between p-3 rounded-xl mb-1 cursor-pointer transition-all duration-200 group relative ${
                                selectedChatId === chat.id
                                    ? "bg-white shadow-sm border border-gray-100"
                                    : "hover:bg-white/60 hover:shadow-sm border border-transparent"
                            }`}
                            onClick={() => onSelectChat(chat.id)}
                        >
                            <div className="flex flex-col flex-1 min-w-0 pr-2">
                <span className={`font-medium truncate text-sm ${selectedChatId === chat.id ? "text-blue-700" : "text-slate-700"}`}>
                  {chat.title}
                </span>
                                {chat.messages.length > 0 && (
                                    <span className="text-gray-400 text-xs truncate mt-0.5">
                    {chat.messages[chat.messages.length - 1].text}
                  </span>
                                )}
                            </div>

                            {/* Delete button only shows on hover or if selected */}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteChat(chat.id);
                                }}
                                className={`p-1.5 rounded-lg transition-all ${
                                    selectedChatId === chat.id
                                        ? "opacity-100 text-gray-400 hover:text-red-500 hover:bg-red-50"
                                        : "opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 hover:bg-red-50"
                                }`}
                                title="Xóa đoạn chat"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))}

                    {filteredChats.length === 0 && (
                        <div className="text-center py-8 text-gray-400 text-sm">
                            Không tìm thấy cuộc trò chuyện nào
                        </div>
                    )}
                </div>

                {/* User Profile Section at bottom */}
                <div className="p-4 border-t border-gray-100 bg-white">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                            US
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-700 truncate">User</p>
                            <p className="text-xs text-gray-400 truncate">Free Plan</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};


export default Sidebar;
