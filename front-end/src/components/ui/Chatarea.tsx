import React, { useEffect, useRef } from "react";
import { Sparkles } from "@/components/icons";
import Message from "./Message";
import TypingText from "./Typingtext";
import FadeInText from "./Fadeintext";
import type { MessageItem } from "./sidebar";

interface ChatAreaProps {
    messages: MessageItem[];
    isTyping: boolean;
    hasMessages?: boolean;
}

const ChatArea: React.FC<ChatAreaProps> = ({ messages, isTyping }) => {
    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);

    if (messages.length === 0) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center relative pb-60">
                <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
                    <div className="absolute w-56 h-56 bg-blue-600/40 rounded-full mix-blend-multiply filter blur-[100px] opacity-90 animate-blob-slow top-1/2 left-[40%] -translate-x-1/2 -translate-y-1/2" />
                    <div className="absolute w-56 h-56 bg-purple-600/40 rounded-full mix-blend-multiply filter blur-[100px] opacity-90 animate-blob-slow animation-delay-2000 top-[45%] left-[60%] -translate-x-1/2 -translate-y-1/2" />
                    <div className="absolute w-60 h-60 bg-pink-600/40 rounded-full mix-blend-multiply filter blur-[100px] opacity-90 animate-blob-slow animation-delay-4000 top-[55%] left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>

                <div className="text-center px-4 relative z-10 max-w-2xl mx-auto mb-20">
                    <div className="text-5xl font-bold font-gabarito bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
                        <TypingText text="What's on your mind?" />
                    </div>

                    <div className="text-slate-500 mt-2 text-xl">
                        <FadeInText text="Bắt đầu cuộc trò chuyện mới hoặc hỏi tôi bất cứ điều gì." />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 overflow-y-auto overflow-x-hidden w-full h-full scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent p-4 bg-white">
            <div className="w-full max-w-3xl mx-auto flex flex-col min-h-full pb-4">
                <div className="flex flex-col gap-6">
                    {messages.map((msg) => (
                        <Message key={msg.id} message={msg} isUser={msg.isUser} />
                    ))}

                    {isTyping && (
                        <div className="flex justify-start w-full animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <div className="flex gap-3 bg-white px-5 py-4 rounded-2xl rounded-tl-none shadow-sm border border-gray-200 items-center min-w-[120px]">
                                <div className="flex-shrink-0">
                                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center shadow-sm">
                                        <Sparkles size={14} className="text-white" />
                                    </div>
                                </div>
                                <div className="flex gap-1.5 items-center px-1">
                                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} className="h-1" />
                </div>
            </div>
        </div>
    );
};

export default ChatArea;