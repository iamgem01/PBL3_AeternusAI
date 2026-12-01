import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import { Sparkles, Copy, RotateCw, File, FileText, Check } from "@/components/icons";
import type { MessageItem } from "../ui/sidebar";

interface MessageProps {
    message: MessageItem;
    isUser: boolean;
    onRepeat?: (text: string) => void;
}

const Message: React.FC<MessageProps> = ({ message, isUser, onRepeat }) => {
    const [isCopied, setIsCopied] = React.useState(false);

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const cleanHtmlContent = (text: string): string => {
        return text
            .replace(/<h3>/g, '\n### ')
            .replace(/<\/h3>/g, '\n')
            .replace(/<p>/g, '\n')
            .replace(/<\/p>/g, '\n')
            .replace(/<strong>/g, '**')
            .replace(/<\/strong>/g, '**')
            .replace(/<em>/g, '*')
            .replace(/<\/em>/g, '*')
            .replace(/<br\s*\/?>/g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
    };

    return (
        <div className={`w-full group ${isUser ? "py-1" : "py-2"}`}>
            <div className="max-w-full w-full mx-auto">
                {/* Thêm items-start để avatar luôn ở trên cùng */}
                <div className={`flex gap-4 items-start ${isUser ? "flex-row-reverse" : ""}`}>

                    {!isUser && (
                        <div className="flex-shrink-0 mt-1">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-sm">
                                <Sparkles size={16} />
                            </div>
                        </div>
                    )}

                    {/* Content Container - Tăng max-w trên mobile */}
                    <div className={`relative flex-1 min-w-0 max-w-[90%] md:max-w-[85%] ${isUser ? "flex flex-col items-end" : ""}`}>

                        {/* USER MESSAGE */}
                        {isUser ? (
                            <div className="bg-gray-100/80 text-gray-800 rounded-2xl rounded-tr-sm px-5 py-3.5 break-words border border-gray-100 shadow-sm">
                                {message.text && (
                                    <div className="whitespace-pre-wrap leading-relaxed">{message.text}</div>
                                )}

                                {message.attachments && message.attachments.length > 0 && (
                                    <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-gray-200/60">
                                        {message.attachments.map((file, index) => (
                                            <a
                                                key={index}
                                                href={file.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-3 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm hover:border-blue-300 transition-colors group/file"
                                            >
                                                <div className="p-1.5 bg-blue-50 rounded text-blue-600 group-hover/file:bg-blue-100">
                                                    <File size={16} />
                                                </div>
                                                <div className="flex-1 min-w-0 text-left">
                                                    <div className="text-gray-700 font-medium truncate max-w-[200px]">
                                                        {file.name}
                                                    </div>
                                                    {file.size && (
                                                        <div className="text-xs text-gray-400">
                                                            {formatFileSize(file.size)}
                                                        </div>
                                                    )}
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            /* AI MESSAGE */
                            <>
                                {/* Context/Files indicators */}
                                {(message.contextUsed || message.notesUsed || message.filesUsed) && (
                                    <div className="mb-4 flex flex-wrap gap-2">
                                        {message.filesUsed && message.filesUsed.length > 0 && (
                                            <div className="inline-flex items-center gap-2 text-xs text-blue-700 bg-blue-50 border border-blue-100 rounded-lg px-3 py-1.5">
                                                <File size={12} />
                                                <span className="font-medium">
                                                    Đọc {message.filesUsed.length} file
                                                </span>
                                            </div>
                                        )}

                                        {message.notesUsed && message.notesUsed.length > 0 && (
                                            <div className="inline-flex items-center gap-2 text-xs text-purple-700 bg-purple-50 border border-purple-100 rounded-lg px-3 py-1.5">
                                                <FileText size={12} />
                                                <span className="font-medium">
                                                    {message.notesUsed.length} ghi chú
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Message metadata badges */}
                                {(message.metadata?.backfilledFromContext || message.metadata?.synthesizedFromContext) && (
                                    <div className="mb-3">
                                        <span className="inline-flex items-center gap-2 text-xs px-2 py-1 rounded-full bg-yellow-50 text-yellow-800 border border-yellow-100">
                                            <span className="font-medium">📌</span>
                                            <span className="truncate">
                                                {message.metadata?.backfilledFromContext ? 'Backfilled from context' : 'Synthesized from context'}
                                            </span>
                                        </span>
                                    </div>
                                )}

                                {/* File preview diagnostics returned by API */}
                                {message.metadata?.filePreviews && message.metadata.filePreviews.length > 0 && (
                                    <div className="mb-3">
                                        {message.metadata.filePreviews.map((f: any, idx: number) => (
                                            <div key={idx} className="mb-2 p-2 bg-gray-50 border border-gray-100 rounded">
                                                <div className="flex items-center justify-between gap-2">
                                                    <div className="text-sm font-medium truncate">{f.fileName} <span className="text-xs text-gray-400">({f.mimeType})</span></div>
                                                    <div className={`text-xs px-2 py-0.5 rounded ${f.extracted ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                                                        {f.extracted ? 'Extracted' : 'No text'}
                                                    </div>
                                                </div>
                                                {f.preview && (
                                                    <div className="mt-2 text-xs text-gray-600 whitespace-pre-wrap">{f.preview}</div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Markdown Content */}
                                <div className="markdown-content text-gray-800 break-words leading-7">
                                    <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                        rehypePlugins={[rehypeHighlight, rehypeRaw]}
                                        components={{
                                            // Tùy chỉnh component như cũ nhưng style kỹ hơn
                                            p: ({ children }) => <p className="mb-4 last:mb-0">{children}</p>,
                                            a: ({ href, children }) => (
                                                <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-medium">
                                                    {children}
                                                </a>
                                            ),
                                            h1: ({ children }) => <h1 className="text-2xl font-bold mb-4 mt-6 text-gray-900">{children}</h1>,
                                            h2: ({ children }) => <h2 className="text-xl font-bold mb-3 mt-5 text-gray-900 border-b pb-1 border-gray-100">{children}</h2>,
                                            h3: ({ children }) => <h3 className="text-lg font-semibold mb-2 mt-4 text-gray-800">{children}</h3>,
                                            ul: ({ children }) => <ul className="list-disc pl-5 mb-4 space-y-1 marker:text-gray-400">{children}</ul>,
                                            ol: ({ children }) => <ol className="list-decimal pl-5 mb-4 space-y-1 marker:text-gray-400">{children}</ol>,
                                            blockquote: ({ children }) => (
                                                <blockquote className="border-l-4 border-blue-500/30 pl-4 py-1 italic my-4 bg-gray-50 rounded-r-lg text-gray-600">
                                                    {children}
                                                </blockquote>
                                            ),
                                            code: ({ inline, className, children, ...props }: any) => {
                                                const match = /language-(\w+)/.exec(className || "");
                                                return !inline && match ? (
                                                    <div className="relative group/code my-4">
                                                        <div className="absolute right-2 top-2 opacity-0 group-hover/code:opacity-100 transition-opacity">
                                                            <span className="text-xs text-gray-400 font-mono uppercase mr-2">{match[1]}</span>
                                                        </div>
                                                        <pre className="rounded-xl bg-[#1e1e1e] text-gray-200 p-4 overflow-x-auto border border-gray-800 shadow-sm text-sm">
                                                            <code className={`hljs language-${match[1]}`} {...props}>
                                                                {children}
                                                            </code>
                                                        </pre>
                                                    </div>
                                                ) : (
                                                    <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono text-red-500 font-medium" {...props}>
                                                        {children}
                                                    </code>
                                                );
                                            },
                                        }}
                                    >
                                        {cleanHtmlContent(message.text)}
                                    </ReactMarkdown>
                                </div>

                                {/* Action buttons - CHUYỂN XUỐNG DƯỚI */}
                                <div className="flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                    <button
                                        onClick={() => handleCopy(message.text)}
                                        className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-1.5"
                                        title="Sao chép"
                                    >
                                        {isCopied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                                        <span className="text-xs font-medium">Copy</span>
                                    </button>

                                    {onRepeat && (
                                        <button
                                            onClick={() => onRepeat(message.text)}
                                            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-1.5"
                                            title="Thử lại"
                                        >
                                            <RotateCw size={14} />
                                            <span className="text-xs font-medium">Regenerate</span>
                                        </button>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Message;