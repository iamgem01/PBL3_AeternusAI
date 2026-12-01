import React, { useState, useRef, useEffect } from "react";
import { Send, Paperclip, FileText, Sparkles } from "@/components/icons";
import ContextMenu, { type Note } from "./ContextMenu";
import type { UserPreferences } from "../../services/api";

interface InputAreaProps {
    onSendMessage: (
        text: string,
        action?:
            | "chat"
            | "summarize"
            | "note"
            | "explain"
            | "improve"
            | "translate",
        notes?: Note[],
        files?: File[]
    ) => void;
    disabled?: boolean;
    hasMessages?: boolean;
    collapsed?: boolean;
    currentPreferences?: UserPreferences;
}

const QUICK_ACTIONS = [
    { id: "summarize", label: "Tóm tắt" },
    { id: "explain", label: "Giải thích" },
    { id: "translate", label: "Dịch thuật" },
    { id: "improve", label: "Cải thiện văn phong" }
] as const;

const InputArea: React.FC<InputAreaProps> = ({
                                                 onSendMessage,
                                                 disabled,
                                                 hasMessages,
                                                 currentPreferences,
                                             }) => {
    const [message, setMessage] = useState("");
    const [selectedAction, setSelectedAction] = useState<
        "chat" | "summarize" | "note" | "explain" | "improve" | "translate" | null
    >(null);
    const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
    const [showContextMenu, setShowContextMenu] = useState(false);
    const [selectedNotes, setSelectedNotes] = useState<Note[]>([]);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const contextButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
        }
    }, [message]);

    const handleSubmit = () => {
        const hasMessage = message.trim().length > 0;
        const hasFiles = attachedFiles.length > 0;

        if ((hasMessage || hasFiles) && !disabled) {
            onSendMessage(
                message.trim(),
                selectedAction || "chat",
                selectedNotes,
                hasFiles ? attachedFiles : undefined
            );

            setMessage("");
            setSelectedAction(null);
            setSelectedNotes([]);
            setAttachedFiles([]);

            if (textareaRef.current) {
                textareaRef.current.style.height = "auto";
            }
        }
    };

    const handleQuickAction = (actionId: string) => {
        setSelectedAction(actionId as "summarize" | "explain" | "translate");
        textareaRef.current?.focus();
    };

    const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        setAttachedFiles((prev) => [...prev, ...files]);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleSelectNote = (note: Note) => {
        setSelectedNotes((prev) => {
            const isAlreadySelected = prev.some((n) => n.id === note.id);
            if (isAlreadySelected) {
                return prev.filter((n) => n.id !== note.id);
            } else {
                return [...prev, note];
            }
        });
    };

    return (
        <div className="w-full bg-transparent pt-5 pb-10 z-30 relative transition-all duration-300">
            <div className="max-w-5xl mx-auto px-4 w-full">

                {/* Top Actions: Context & Quick Actions */}
                <div className="flex items-center justify-between mb-5 gap-2">
                    {/* Add Context Button */}
                    <div className="relative">
                        <button
                            ref={contextButtonRef}
                            onClick={() => setShowContextMenu(!showContextMenu)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full transition-all border shadow-sm group ${
                                selectedNotes.length > 0
                                    ? "bg-blue-50 text-blue-600 border-blue-200"
                                    : "bg-white/80 backdrop-blur-sm text-gray-500 border-gray-200 hover:bg-white hover:text-gray-700 hover:border-gray-300"
                            }`}
                        >
                            <span>@ Context</span>
                            {selectedNotes.length > 0 && (
                                <span className="bg-blue-600 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full">
                                     {selectedNotes.length}
                                </span>
                            )}
                        </button>
                        <ContextMenu
                            isOpen={showContextMenu}
                            onClose={() => setShowContextMenu(false)}
                            onSelectNote={handleSelectNote}
                            selectedNotes={selectedNotes}
                        />
                    </div>

                    {/* Quick Actions - Float right or flex based on space */}
                    {message.trim().length > 0 && (
                        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none animate-in fade-in slide-in-from-bottom-1 duration-200">
                            {QUICK_ACTIONS.map((action) => (
                                <button
                                    key={action.id}
                                    onClick={() => handleQuickAction(action.id)}
                                    className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap border shadow-sm ${
                                        selectedAction === action.id
                                            ? "bg-violet-50 text-violet-700 border-violet-200"
                                            : "bg-white/80 backdrop-blur-sm text-gray-500 hover:bg-white hover:text-gray-700 border-gray-200"
                                    }`}
                                    disabled={disabled}
                                >
                                    <span className="mr-1">✨</span>
                                    {action.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* File & Note Previews (Chips) */}
                {(attachedFiles.length > 0 || selectedNotes.length > 0) && (
                    <div className="mb-3 flex flex-wrap gap-2 max-h-[100px] overflow-y-auto custom-scrollbar px-1">
                        {selectedNotes.map((note) => (
                            <div key={note.id} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-blue-100 rounded-lg text-xs shadow-sm group animate-in zoom-in-95 duration-200">
                                <FileText size={12} className="text-blue-500" />
                                <span className="text-blue-700 max-w-[150px] truncate font-medium">{note.title}</span>
                                <button
                                    onClick={() => handleSelectNote(note)}
                                    className="text-gray-400 hover:text-red-500 ml-1 transition-colors"
                                >×</button>
                            </div>
                        ))}

                        {attachedFiles.map((file, index) => (
                            <div key={index} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs shadow-sm group animate-in zoom-in-95 duration-200">
                                <FileText size={12} className="text-gray-500" />
                                <span className="text-gray-700 max-w-[150px] truncate font-medium">{file.name}</span>
                                <button
                                    onClick={() => setAttachedFiles(prev => prev.filter((_, i) => i !== index))}
                                    className="text-gray-400 hover:text-red-500 ml-1 transition-colors"
                                >×</button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Main Input Container */}
                <div
                    className={`relative flex items-end gap-2 p-2 border rounded-[26px] shadow-sm transition-all duration-300 ease-in-out
                    ${disabled ? 'opacity-60 cursor-not-allowed bg-gray-50' : 'bg-white/70 backdrop-blur-xl hover:shadow-md hover:border-gray-300 focus-within:bg-white focus-within:shadow-lg focus-within:border-blue-400/50'}
                    ${message ? 'border-gray-300' : 'border-gray-200'}
                    `}
                >
                    {/* Attach Button */}
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all duration-200 flex-shrink-0"
                        title="Đính kèm file"
                        disabled={disabled}
                    >
                        <Paperclip size={20} className="transform -rotate-45" />
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        onChange={handleFileAttach}
                        className="hidden"
                    />

                    {/* Textarea */}
                    <textarea
                        ref={textareaRef}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Nhập tin nhắn của bạn..."
                        className="flex-1 resize-none outline-none text-gray-800 py-3 bg-transparent leading-relaxed max-h-[200px] overflow-y-auto placeholder:text-gray-400"
                        rows={1}
                        style={{ minHeight: "44px" }}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit();
                            }
                        }}
                        disabled={disabled}
                    />

                    {/* Send Button */}
                    <button
                        onClick={handleSubmit}
                        disabled={(!message.trim() && attachedFiles.length === 0) || disabled}
                        className={`p-2.5 rounded-full transition-all duration-300 flex items-center justify-center flex-shrink-0
                            ${(!message.trim() && attachedFiles.length === 0) || disabled
                            ? "bg-gray-100 text-gray-300 cursor-not-allowed"
                            : "bg-black text-white hover:bg-gray-800 hover:scale-105 active:scale-95 shadow-md"
                        }`}
                    >
                        {(!message.trim() && attachedFiles.length === 0) ? (
                            <Send size={18} />
                        ) : (
                            <Send size={18} className="ml-0.5" />
                        )}
                    </button>
                </div>

                {/* Footer Text */}
                <div className="text-center mt-3">
                    <p className="text-[10px] text-gray-400 font-medium tracking-wide">
                        Aeternus AI có thể mắc lỗi. Hãy kiểm tra các thông tin quan trọng.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default InputArea;