import React, { useState, useEffect, useCallback } from "react";
import { apiService, ApiError, type UserPreferences } from "../../services/api";
import Sidebar from "../../components/layout/sidebar/sidebar";
import HistoryPanel from "../../components/ui/HistoryPanel";
import Header from "../../components/ui/header";
import ChatArea from "../../components/ui/Chatarea";
import InputArea from "../../components/ui/InputArea";
import PersonalizeModal from "@/components/modals/PersonalizeModal";
import type { Chat, MessageItem } from "../../components/ui/sidebar";

interface ExtendedChat extends Chat {
    sessionId?: string;
    hasContext?: boolean;
    hasFiles?: boolean;
    filesInfo?: Array<{ name: string; type: string; size: number }>;
    contextInfo?: string;
    userId?: string;
    lastUpdated?: Date;
}

const ChatPage: React.FC = () => {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [isPersonalizeOpen, setIsPersonalizeOpen] = useState(false);

    const [userId] = useState(() => {
        if (typeof window === 'undefined') {
            return 'user-' + Date.now();
        }
        const storedUserId = localStorage.getItem('ai-service-userId');
        if (storedUserId) return storedUserId;

        const newUserId = 'user-' + Date.now();
        localStorage.setItem('ai-service-userId', newUserId);
        return newUserId;
    });

    const [userPreferences, setUserPreferences] = useState<UserPreferences>({
        tone: 'professional',
        responseLength: 'detailed',
        expertise: 'intermediate'
    });

    const [chats, setChats] = useState<ExtendedChat[]>([
        {
            id: 1,
            title: "New Chat",
            messages: [],
            sessionId: undefined,
            hasContext: false,
            hasFiles: false,
            userId: userId,
            lastUpdated: new Date()
        },
    ]);

    const [selectedChatId, setSelectedChatId] = useState(1);
    const [isTyping, setIsTyping] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const selectedChat = chats.find((chat) => chat.id === selectedChatId);

    useEffect(() => {
        loadDefaultPreferences();
    }, []);

    useEffect(() => {
        setChats(prev => prev.map(chat => ({
            ...chat,
            userId: userId
        })));
    }, [userId]);

    const loadDefaultPreferences = async () => {
        try {
            const response = await apiService.getDefaultPreferences();
            if (response.data.defaultPreferences) {
                setUserPreferences(response.data.defaultPreferences);
            }
        } catch (error) {
            console.log('Using default preferences (API not available)');
        }
    };

    const handleTogglePersonalise = () => {
        setIsPersonalizeOpen(true);
    };

    // Load user sessions (for history panel) when panel is opened
    useEffect(() => {
        const loadSessions = async () => {
            try {
                const res = await apiService.getUserSessions(userId);
                if (res && res.data) {
                    const sessions = res.data as any[];
                    // Map sessions to chat items, preserve existing local new chats
                    setChats(prev => {
                        const existingNew = prev.filter(c => !c.sessionId);
                        const mapped = sessions.map((s, idx) => ({
                            id: Date.now() + idx + 1,
                            title: s.title || `Session ${s.sessionId.substring(0,8)}`,
                            messages: [],
                            sessionId: s.sessionId,
                            hasContext: s.hasContext,
                            hasFiles: s.hasFiles,
                            filesInfo: s.filesCount ? new Array(s.filesCount).fill({ name: 'file', type: 'unknown', size: 0 }) : undefined,
                            userId: userId,
                            lastUpdated: s.lastAccessed ? new Date(s.lastAccessed) : new Date()
                        }));

                        return [...existingNew, ...mapped];
                    });
                }
            } catch (err) {
                console.warn('Could not load user sessions:', err);
            }
        };

        if (isHistoryOpen) loadSessions();
    }, [isHistoryOpen, userId]);

    const handleSendMessage = useCallback(async (
        text: string,
        action: "chat" | "summarize" | "note" | "explain" | "improve" | "translate" = "chat",
        notes?: Array<{ id: string; title: string; content?: string }>,
        files?: File[]
    ) => {
        if (!text.trim() && (!files || files.length === 0)) {
            setError('Vui lòng nhập tin nhắn hoặc chọn file');
            return;
        }

        const userMessage: MessageItem = {
            id: crypto.randomUUID(),
            text: text || "🔎 Đã gửi file(s) để phân tích",
            isUser: true,
            timestamp: new Date(),
            attachments: files ? files.map(file => ({
                name: file.name,
                url: URL.createObjectURL(file),
                type: file.type,
                size: file.size
            })) : undefined
        };

        const context = notes && notes.length > 0
            ? notes.map((note) => `### 📝 Note: ${note.title}\n\n${note.content || ""}`).join("\n\n---\n\n")
            : undefined;

        const contextSummary = notes && notes.length > 0
            ? `Đã sử dụng ${notes.length} ghi chú làm context`
            : undefined;

        const filesInfo = files && files.length > 0
            ? files.map(f => ({ name: f.name, type: f.type, size: f.size }))
            : undefined;

        setChats((prev) => {
            return prev.map((chat) => {
                if (chat.id === selectedChatId) {
                    const newMessages = [...chat.messages, userMessage];
                    const newTitle = chat.messages.length === 0
                        ? text.length > 30 ? text.substring(0, 30) + "..." : text || "File conversation"
                        : chat.title;

                    return {
                        ...chat,
                        messages: newMessages,
                        title: newTitle,
                        lastUpdated: new Date()
                    };
                }
                return chat;
            });
        });

        setIsTyping(true);
        setError(null);

        try {
            const hasExistingSession = !!selectedChat?.sessionId;
            const shouldSendContext = !hasExistingSession && context;
            const shouldSendFiles = !hasExistingSession && files && files.length > 0;

            const response = await apiService.sendMessage({
                message: text || "Hãy phân tích các file tôi gửi",
                action,
                context: shouldSendContext ? context : undefined,
                files: shouldSendFiles ? files : undefined,
                preferences: undefined,
                sessionId: selectedChat?.sessionId,
                userId: userId,
            });

            setChats((prev) =>
                prev.map((chat) => {
                    if (chat.id === selectedChatId) {
                        const updatedChat: ExtendedChat = {
                            ...chat,
                            sessionId: response.data.sessionId || chat.sessionId,
                            userId: userId,
                            lastUpdated: new Date()
                        };

                        if (response.data.metadata) {
                            updatedChat.hasContext = response.data.metadata.hasContext;
                            updatedChat.hasFiles = response.data.metadata.hasFiles;

                            if (filesInfo && response.data.metadata.hasFiles) {
                                updatedChat.filesInfo = filesInfo;
                            }

                            if (contextSummary && response.data.metadata.hasContext) {
                                updatedChat.contextInfo = contextSummary;
                            }
                        }
                        return updatedChat;
                    }
                    return chat;
                })
            );

            const aiResponse: MessageItem = {
                id: crypto.randomUUID(),
                text: response.data.response,
                isUser: false,
                timestamp: new Date(),
                metadata: response.data.metadata,
                contextUsed: response.data.metadata?.hasContext ? contextSummary : undefined,
                notesUsed: response.data.metadata?.hasContext ? notes : undefined,
                filesUsed: response.data.metadata?.hasFiles ? filesInfo : undefined
            };

            setChats((prev) =>
                prev.map((chat) =>
                    chat.id === selectedChatId
                        ? {
                            ...chat,
                            messages: [...chat.messages, aiResponse],
                            lastUpdated: new Date()
                        }
                        : chat
                )
            );

        } catch (err) {
            console.error("Error sending message:", err);
            let errorMessage = "Không thể kết nối đến server. Vui lòng thử lại sau.";
            if (err instanceof ApiError) {
                errorMessage = err.message;
            }
            setError(errorMessage);

            const errorResponse: MessageItem = {
                id: crypto.randomUUID(),
                text: `❌ **Lỗi**: ${errorMessage}\n\n*Vui lòng thử lại hoặc kiểm tra kết nối mạng*`,
                isUser: false,
                timestamp: new Date(),
            };

            setChats((prev) =>
                prev.map((chat) =>
                    chat.id === selectedChatId
                        ? {
                            ...chat,
                            messages: [...chat.messages, errorResponse],
                            lastUpdated: new Date()
                        }
                        : chat
                )
            );
        } finally {
            setIsTyping(false);
        }
    }, [selectedChatId, selectedChat?.sessionId, userId]);

    const handleNewChat = useCallback(() => {
        const newChat: ExtendedChat = {
            id: Date.now(),
            title: "New Chat",
            messages: [],
            sessionId: undefined,
            hasContext: false,
            hasFiles: false,
            userId: userId,
            lastUpdated: new Date()
        };

        setChats((prev) => [newChat, ...prev]);
        setSelectedChatId(newChat.id);
        setError(null);
    }, [userId]);

    const handleDeleteChat = useCallback((id: number) => {
        setChats((prev) => prev.filter((chat) => chat.id !== id));
        if (selectedChatId === id && chats.length > 1) {
            const nextChat = chats.find((chat) => chat.id !== id);
            if (nextChat) setSelectedChatId(nextChat.id);
        }
    }, [selectedChatId, chats]);

    const [isBackfilling, setIsBackfilling] = useState(false);

    const handleSelectChat = useCallback(async (id: number) => {
        setSelectedChatId(id);
        setIsHistoryOpen(false);
        setError(null);

        // If selected chat has sessionId but no messages loaded, fetch messages
        const chat = chats.find(c => c.id === id);
        if (chat?.sessionId && (!chat.messages || chat.messages.length === 0)) {
            try {
                const sessionRes = await apiService.getSessionData(chat.sessionId!, true, 200);
                if (sessionRes && sessionRes.data) {
                    const messages = ((sessionRes.data as any) || (sessionRes as any)).messages || [];
                    // Map backend messages to MessageItem shape
                    const mapped = messages.map((m: any) => ({
                        id: crypto.randomUUID(),
                        text: m.content,
                        isUser: m.sender === 'user',
                        timestamp: m.createdAt ? new Date(m.createdAt) : new Date(),
                        metadata: m.metadata || undefined,
                    }));

                    setChats(prev => prev.map(pc => pc.id === id ? { ...pc, messages: mapped } : pc));
                }
            } catch (err) {
                console.warn('Could not fetch session messages:', err);
            }
        }
    }, [chats]);

    const handleBackfill = useCallback(async () => {
        if (!selectedChat?.sessionId) return;
        setIsBackfilling(true);
        setError(null);
        try {
            const res = await apiService.backfillSession(selectedChat.sessionId, userId);
            if (res && res.data && res.data.backfilled) {
                // Fetch messages and update chat
                const sessionRes = await apiService.getSessionData(selectedChat.sessionId, true, 200);
                if (sessionRes && sessionRes.data) {
                    const messages = ((sessionRes.data as any) || (sessionRes as any)).messages || [];
                    const mapped = messages.map((m: any) => ({
                        id: crypto.randomUUID(),
                        text: m.content,
                        isUser: m.sender === 'user',
                        timestamp: m.createdAt ? new Date(m.createdAt) : new Date(),
                        metadata: m.metadata || undefined,
                    }));

                    setChats(prev => prev.map(pc => pc.id === selectedChatId ? { ...pc, messages: mapped, lastUpdated: new Date() } : pc));
                }
            } else {
                // Nothing to backfill
                setError('No backfill was required for this session');
            }
        } catch (err) {
            console.error('Backfill error:', err);
            setError('Could not backfill session');
        } finally {
            setIsBackfilling(false);
        }
    }, [selectedChat, selectedChatId, userId]);

    const hasMessages = selectedChat && selectedChat.messages.length > 0;

    const handlePreferencesUpdate = useCallback((newPreferences: UserPreferences) => {
        setUserPreferences(newPreferences);
    }, []);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    return (
        <div className="h-screen flex bg-white overflow-hidden relative">

            <Sidebar
                collapsed={sidebarCollapsed}
                setCollapsed={setSidebarCollapsed}
            />

            <HistoryPanel
                isOpen={isHistoryOpen}
                onClose={() => setIsHistoryOpen(false)}
                chats={chats}
                onSelectChat={handleSelectChat}
                onDeleteChat={handleDeleteChat}
                onNewChat={handleNewChat}
                selectedChatId={selectedChatId}
            />

            <PersonalizeModal
                isOpen={isPersonalizeOpen}
                onClose={() => setIsPersonalizeOpen(false)}
                currentPreferences={userPreferences}
                onSave={handlePreferencesUpdate}
            />

            <div className={`flex min-w-0 min-h-0 flex-col flex-1 h-full relative transition-all duration-300 ease-in-out ${
                sidebarCollapsed ? "ml-0" : "ml-0 md:ml-[var(--sidebar-width)]"
            }`}>

                <div className="absolute top-0 left-0 right-0 z-30">
                    <Header
                        onToggleHistory={() => setIsHistoryOpen(!isHistoryOpen)}
                        onTogglePersonalise={handleTogglePersonalise}
                        currentChat={selectedChat?.title}
                        hasMessages={hasMessages}
                        collapsed={sidebarCollapsed}
                    />

                    {error && (
                        <div className="bg-red-50 border-b border-red-200 px-4 py-2">
                            <div className="max-w-3xl mx-auto flex items-center justify-between text-sm text-red-700">
                                <span>{error}</span>
                                <button onClick={clearError} className="font-bold hover:text-red-900">×</button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex-1 flex flex-col h-full pt-[60px] bg-white relative">
                    {selectedChat?.sessionId && (
                        <div className="flex-none bg-white/95 backdrop-blur-md border-b border-blue-100 px-4 py-2 z-20 text-center">
                            <div className="flex items-center justify-center gap-2 text-xs text-blue-700">
                                <span className="font-medium">📌 Session:</span>
                                <span className="font-mono bg-blue-50 px-2 py-1 rounded border border-blue-100">
                                    {selectedChat.sessionId.substring(0, 8)}...
                                </span>
                                {selectedChat.hasContext && (
                                    <span className="px-2 py-1 bg-purple-50 text-purple-700 rounded border border-purple-100 flex items-center gap-1">
                                        <span>📝</span><span>Context</span>
                                    </span>
                                )}
                                {selectedChat.hasFiles && (
                                    <span className="px-2 py-1 bg-green-50 text-green-700 rounded border border-green-100 flex items-center gap-1">
                                        <span>📎</span><span>Files ({selectedChat.filesInfo?.length || 0})</span>
                                    </span>
                                )}

                                {/* Backfill button for legacy sessions */}
                                {selectedChat?.sessionId && selectedChat.hasContext && (!selectedChat.messages || selectedChat.messages.length === 0) && (
                                    <button
                                        onClick={handleBackfill}
                                        disabled={isBackfilling}
                                        className="ml-3 px-2 py-1 text-xs rounded-md border border-yellow-100 bg-yellow-50 text-yellow-800 hover:bg-yellow-100 transition-colors"
                                    >
                                        {isBackfilling ? 'Running...' : 'Backfill history'}
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="flex-1 min-h-0 relative flex flex-col">
                        <ChatArea
                            messages={selectedChat?.messages || []}
                            isTyping={isTyping}
                            hasMessages={hasMessages}
                        />
                    </div>

                    <div className={`z-30 transition-all duration-700 ease-in-out ${
                        !hasMessages
                            ? "absolute top-[55%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl px-4"
                            // [UPDATE]: Đổi 'bg-white' thành 'bg-transparent' để hỗ trợ hiệu ứng kính mờ của Input
                            : "flex-none w-full bg-transparent relative"
                    }`}>
                        <InputArea
                            onSendMessage={handleSendMessage}
                            disabled={isTyping}
                            hasMessages={hasMessages}
                            currentPreferences={userPreferences}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatPage;