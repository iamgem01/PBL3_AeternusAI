import { Request, Response, NextFunction } from "express";
import { geminiService, UserPreferences } from "../services/gemini.service.js";
import { groqService } from "../services/groq.service.js";
import { SessionService } from "../services/session.service.js";
import multer from "multer";

// --- CẤU HÌNH UPLOAD ---
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 20 * 1024 * 1024, // Giới hạn 20MB mỗi file
    },
    fileFilter: (req, file, cb) => {
        // Chấp nhận: Ảnh, PDF, Text, Word, Excel
        const allowedMimes = [
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",
            "application/pdf",
            "text/plain",
            "text/markdown",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ];

        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error(`Định dạng file ${file.mimetype} không được hỗ trợ`));
        }
    },
});

// --- HELPER: Chuẩn hóa dữ liệu file (với trích xuất text nếu có) ---
import { extractTextFromBuffer } from "../services/file.service.js";

const processUploadedFiles = async (files: Express.Multer.File[] | undefined) => {
    if (!files || files.length === 0) return undefined;

    const processed: any[] = [];

    for (const file of files) {
        try {
            const { text, extracted } = await extractTextFromBuffer(file.buffer, file.mimetype, file.originalname);
            processed.push({
                mimeType: file.mimetype,
                data: file.buffer,
                fileName: file.originalname,
                extractedText: text,
                extracted: extracted,
            });
            console.log(`📎 Processed file: ${file.originalname} (${file.mimetype}) extracted=${extracted}`);
        } catch (err) {
            console.warn(`⚠️ Failed to process uploaded file ${file.originalname}:`, err);
            processed.push({ mimeType: file.mimetype, data: file.buffer, fileName: file.originalname });
        }
    }

    return processed;
};

// 🔥 FIXED: Helper function to process session data - LOGIC MỚI HOÀN TOÀN
const processSession = async (
    sessionId: string | undefined,
    context: string | undefined,
    files: Express.Multer.File[] | undefined,
    userId: string = "anonymous",
    action: string = "chat"
) => {
    let finalSessionId = sessionId;
    let finalContext = context;
    let finalFiles = files;

    // 🔥 VALIDATION: Đảm bảo userId hợp lệ
    const validUserId =
        userId && userId !== "anonymous" ? userId : `anon-${Date.now()}`;

    if (sessionId) {
        try {
            // 🔍 Kiểm tra session có tồn tại không
            const session = await SessionService.getSession(sessionId, validUserId);

            if (session) {
                console.log(
                    `✅ Found existing session: ${sessionId} for user: ${validUserId}`
                );

                // 🔥 FIX: Allow context override - prioritize NEW context from request
                // If user provides new context → update session with new context
                // If no new context → fallback to existing session context
                if (context && context.trim().length > 0) {
                    // User wants to change context
                    await SessionService.updateContext(sessionId, context, validUserId);
                    finalContext = context;
                    console.log(
                        `🔄 Updated session context (${context.length} chars) - context override allowed`
                    );
                } else if (session.context) {
                    // No new context provided, use existing from session
                    finalContext = session.context;
                    console.log(
                        `📖 Using existing context from session: ${session.context.length} chars`
                    );
                }

                // 🔥 Similarly for files: prioritize NEW files if provided
                if (files && files.length > 0) {
                    // User uploads new files → replace old files
                    await SessionService.addFiles(sessionId, files, validUserId);
                    finalFiles = files;
                    console.log(
                        `🔄 Added ${files.length} new files to session - files can be updated`
                    );
                } else {
                    // No new files, check for existing files in session
                    const sessionFiles = await SessionService.getFiles(
                        sessionId,
                        validUserId
                    );
                    if (sessionFiles.length > 0) {
                        finalFiles = sessionFiles.map((file) => ({
                            ...file,
                            buffer: file.content,
                            originalname: file.fileName,
                            mimetype: file.mimeType,
                            size: file.size,
                            fieldname: "files",
                        })) as unknown as Express.Multer.File[];
                        console.log(
                            `📚 Using ${finalFiles.length} existing files from session`
                        );
                    }
                }

                // Update lastAccessed
                await SessionService.updateLastAccessed(sessionId, validUserId);
            } else {
                // Session ID không tồn tại hoặc không thuộc về user -> Tạo mới
                console.log(
                    `⚠️ Session ${sessionId} not found or access denied, creating new session for user: ${validUserId}`
                );
                finalSessionId = await SessionService.createSession(
                    validUserId,
                    action
                );

                if (context && context.trim().length > 0) {
                    await SessionService.updateContext(
                        finalSessionId,
                        context,
                        validUserId
                    );
                    finalContext = context;
                }
                if (files && files.length > 0) {
                    await SessionService.addFiles(finalSessionId, files, validUserId);
                    finalFiles = files;
                }
            }
        } catch (error) {
            console.error(`❌ Error processing session ${sessionId}:`, error);
            // Fallback: tạo session mới
            finalSessionId = await SessionService.createSession(validUserId, action);
            if (context) finalContext = context;
            if (files) finalFiles = files;
        }
    } else {
        // 🆕 Không có sessionId -> Tạo session mới
        console.log(`🆕 Creating new session for user: ${validUserId}`);
        finalSessionId = await SessionService.createSession(validUserId, action);

        if (context && context.trim().length > 0) {
            await SessionService.updateContext(finalSessionId, context, validUserId);
            finalContext = context;
            console.log(`📝 Added context to new session: ${context.length} chars`);
        }
        if (files && files.length > 0) {
            await SessionService.addFiles(finalSessionId, files, validUserId);
            finalFiles = files;
            console.log(`📎 Added ${files.length} files to new session`);
        }
    }

    return {
        sessionId: finalSessionId!,
        context: finalContext,
        files: finalFiles || [],
        userId: validUserId,
    };
};

class ChatController {
    /**
     * 1. MAIN CHAT ENDPOINT
     * Xử lý hội thoại thông minh, hỗ trợ Context và File đính kèm.
     * Route: POST /api/chat/message
     */
    async sendMessage(req: Request, res: Response, next: NextFunction) {
        try {
            const {
                message,
                context,
                preferences,
                userId = "anonymous",
                action = "chat",
                sessionId,
            } = req.body;

            const files = req.files as Express.Multer.File[];

            console.log(
                `📨 [Request] SessionId: ${
                    sessionId || "NEW"
                } | Action: ${action} | User: ${userId}`
            );
            console.log(
                `📊 [Request] HasContext: ${!!context} | HasFiles: ${
                    files?.length || 0
                }`
            );
            console.log(`💬 [Message] Length: ${message?.length || 0} chars`);

            // 🔥 Xử lý session - LUÔN sử dụng context/files từ session nếu có
            const {
                sessionId: finalSessionId,
                context: finalContext,
                files: finalFiles,
                userId: finalUserId,
            } = await processSession(sessionId, context, files, userId, action);

            const fileData = await processUploadedFiles(finalFiles);

            console.log(`🎯 [Processing] FinalSessionId: ${finalSessionId}`);
            console.log(
                `📚 [Processing] Using Context: ${!!finalContext} (${
                    finalContext?.length || 0
                } chars) | Using Files: ${fileData?.length || 0}`
            );

            if (fileData && fileData.length > 0) {
                fileData.forEach((f: any) => {
                    if (f.extracted && f.extractedText) {
                        console.log(
                            `🔍 File extracted: ${f.fileName} (preview ${Math.min((f.extractedText||'').length, 120)} chars)`
                        );
                    }
                });
            }
            console.log(`👤 [User] Final UserId: ${finalUserId}`);

            if (message && message.trim().length > 0) {
                try {
                    await SessionService.addMessage(finalSessionId, {
                        sender: 'user',
                        role: 'user',
                        content: message,
                    }, finalUserId);
                } catch (err) {
                    console.warn(`⚠️ Could not save user message for session ${finalSessionId}:`, err);
                }
            }

            let response: string;

            // 🔥 HELPER: Try Gemini with auto-fallback to Groq
            const tryWithFallback = async (
                geminiOperation: () => Promise<string>,
                groqOperation?: () => Promise<string>
            ): Promise<string> => {
                try {
                    return await geminiOperation();
                } catch (geminiError: any) {
                    console.warn(`⚠️ Gemini error: ${geminiError.message}`);

                    if (groqService.isAvailable() && groqOperation) {
                        console.log("⚡ Switching to Groq fallback...");
                        return await groqOperation();
                    }

                    // Nếu không có Groq hoặc không có groqOperation → throw error
                    throw geminiError;
                }
            };

            // Xử lý các action khác nhau với auto-fallback
            switch (action) {
                case "summarize":
                    response = await tryWithFallback(
                        () => geminiService.summarize(message, 300, preferences),
                        groqService.isAvailable()
                            ? () =>
                                groqService.chat(
                                    `Summarize this concisely:\n\n${message}`,
                                    undefined,
                                    undefined,
                                    preferences
                                )
                            : undefined
                    );
                    break;

                case "note":
                    response = await tryWithFallback(
                        () => geminiService.createNote(message, preferences),
                        groqService.isAvailable()
                            ? () =>
                                groqService.chat(
                                    `Create structured notes from:\n\n${message}`,
                                    undefined,
                                    undefined,
                                    preferences
                                )
                            : undefined
                    );
                    break;

                case "explain":
                    response = await tryWithFallback(
                        () => geminiService.explain(message, preferences),
                        groqService.isAvailable()
                            ? () =>
                                groqService.chat(
                                    `Explain this clearly:\n\n${message}`,
                                    undefined,
                                    undefined,
                                    preferences
                                )
                            : undefined
                    );
                    break;

                case "improve":
                    const { style } = req.body;
                    response = await tryWithFallback(
                        () => geminiService.improveWriting(message, style, preferences),
                        groqService.isAvailable()
                            ? () =>
                                groqService.chat(
                                    `Improve this text (style: ${style}):\n\n${message}`,
                                    undefined,
                                    undefined,
                                    preferences
                                )
                            : undefined
                    );
                    break;

                case "translate":
                    const { targetLanguage } = req.body;
                    response = await tryWithFallback(
                        () => geminiService.translate(message, targetLanguage, preferences),
                        groqService.isAvailable()
                            ? () =>
                                groqService.chat(
                                    `Translate to ${targetLanguage}:\n\n${message}`,
                                    undefined,
                                    undefined,
                                    preferences
                                )
                            : undefined
                    );
                    break;

                case "chat":
                default:
                    response = await tryWithFallback(
                        () =>
                            geminiService.chat(message, finalContext, fileData, preferences),
                        groqService.isAvailable()
                            ? () =>
                                groqService.chat(message, finalContext, fileData, preferences)
                            : undefined
                    );
                    break;
            }

            console.log(
                `✅ [Response] Success | SessionId: ${finalSessionId} | ResponseLength: ${response.length}`
            );

            // 🔥 Lưu response của assistant vào session
            try {
                await SessionService.addMessage(finalSessionId, {
                    sender: 'assistant',
                    role: 'assistant',
                    content: response,
                }, finalUserId);
            } catch (err) {
                console.warn(`⚠️ Could not save assistant message for session ${finalSessionId}:`, err);
            }

            // 🔥 Lấy session summary để trả về metadata
            const sessionSummary = await SessionService.getSessionSummary(
                finalSessionId,
                finalUserId
            );

            // Prepare file preview diagnostics for response
            const filePreviews = (fileData || []).map((f: any) => ({
                fileName: f.fileName,
                mimeType: f.mimeType,
                extracted: !!f.extracted,
                preview: f.extractedText ? (f.extractedText.length > 300 ? f.extractedText.substring(0, 300) + '...' : f.extractedText) : undefined,
            }));

            res.json({
                status: "success",
                data: {
                    response,
                    action,
                    sessionId: finalSessionId,
                    timestamp: new Date().toISOString(),
                    metadata: {
                        hasContext: !!finalContext,
                        contextLength: finalContext?.length || 0,
                        hasFiles: !!fileData && fileData.length > 0,
                        filesCount: fileData?.length || 0,
                        userId: finalUserId,
                        sessionSummary: sessionSummary,
                        filePreviews,
                    },
                },
            });
        } catch (error) {
            console.error("❌ Error in sendMessage:", error);
            next(error);
        }
    }

    /**
     * 2. SUMMARIZE ENDPOINT
     * Tóm tắt văn bản chuyên sâu.
     * Route: POST /api/chat/summarize
     */
    async summarize(req: Request, res: Response, next: NextFunction) {
        try {
            const { text, maxLength, preferences } = req.body;

            console.log(
                `📄 [Summarize] Length: ${text?.length} chars | MaxLength: ${maxLength}`
            );

            // 🔥 Try Gemini with auto-fallback to Groq
            const tryWithFallback = async (
                geminiOperation: () => Promise<string>,
                groqOperation?: () => Promise<string>
            ): Promise<string> => {
                try {
                    return await geminiOperation();
                } catch (geminiError: any) {
                    console.warn(`⚠️ Gemini error: ${geminiError.message}`);

                    if (groqService.isAvailable() && groqOperation) {
                        console.log("⚡ Switching to Groq fallback...");
                        return await groqOperation();
                    }

                    throw geminiError;
                }
            };

            const summary = await tryWithFallback(
                () => geminiService.summarize(text, maxLength, preferences),
                groqService.isAvailable()
                    ? () =>
                        groqService.chat(
                            `Summarize this concisely (max ${maxLength} chars):\n\n${text}`,
                            undefined,
                            undefined,
                            preferences
                        )
                    : undefined
            );

            res.json({
                status: "success",
                data: { summary },
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * 3. CREATE NOTE ENDPOINT
     * Tạo ghi chú cấu trúc Markdown.
     * Route: POST /api/chat/note
     */
    async createNote(req: Request, res: Response, next: NextFunction) {
        try {
            const { text, preferences } = req.body;

            console.log(`📝 [Create Note] Length: ${text?.length} chars`);

            // 🔥 Try Gemini with auto-fallback to Groq
            const tryWithFallback = async (
                geminiOperation: () => Promise<string>,
                groqOperation?: () => Promise<string>
            ): Promise<string> => {
                try {
                    return await geminiOperation();
                } catch (geminiError: any) {
                    console.warn(`⚠️ Gemini error: ${geminiError.message}`);

                    if (groqService.isAvailable() && groqOperation) {
                        console.log("⚡ Switching to Groq fallback...");
                        return await groqOperation();
                    }

                    throw geminiError;
                }
            };

            const note = await tryWithFallback(
                () => geminiService.createNote(text, preferences),
                groqService.isAvailable()
                    ? () =>
                        groqService.chat(
                            `Create structured notes from:\n\n${text}`,
                            undefined,
                            undefined,
                            preferences
                        )
                    : undefined
            );

            res.json({
                status: "success",
                data: { note },
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * 4. EXPLAIN ENDPOINT
     * Giải thích khái niệm.
     * Route: POST /api/chat/explain
     */
    async explain(req: Request, res: Response, next: NextFunction) {
        try {
            const { text, preferences } = req.body;

            console.log(`🎓 [Explain] Length: ${text?.length} chars`);

            // 🔥 Try Gemini with auto-fallback to Groq
            const tryWithFallback = async (
                geminiOperation: () => Promise<string>,
                groqOperation?: () => Promise<string>
            ): Promise<string> => {
                try {
                    return await geminiOperation();
                } catch (geminiError: any) {
                    console.warn(`⚠️ Gemini error: ${geminiError.message}`);

                    if (groqService.isAvailable() && groqOperation) {
                        console.log("⚡ Switching to Groq fallback...");
                        return await groqOperation();
                    }

                    throw geminiError;
                }
            };

            const explanation = await tryWithFallback(
                () => geminiService.explain(text, preferences),
                groqService.isAvailable()
                    ? () =>
                        groqService.chat(
                            `Explain this clearly:\n\n${text}`,
                            undefined,
                            undefined,
                            preferences
                        )
                    : undefined
            );

            res.json({
                status: "success",
                data: { explanation },
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * 5. IMPROVE WRITING ENDPOINT
     * Cải thiện văn phong.
     * Route: POST /api/chat/improve
     */
    async improveWriting(req: Request, res: Response, next: NextFunction) {
        try {
            const { text, style, preferences } = req.body;

            console.log(
                `✏️ [Improve] Style: ${style} | Length: ${text?.length} chars`
            );

            // 🔥 Try Gemini with auto-fallback to Groq
            const tryWithFallback = async (
                geminiOperation: () => Promise<string>,
                groqOperation?: () => Promise<string>
            ): Promise<string> => {
                try {
                    return await geminiOperation();
                } catch (geminiError: any) {
                    console.warn(`⚠️ Gemini error: ${geminiError.message}`);

                    if (groqService.isAvailable() && groqOperation) {
                        console.log("⚡ Switching to Groq fallback...");
                        return await groqOperation();
                    }

                    throw geminiError;
                }
            };

            const improved = await tryWithFallback(
                () => geminiService.improveWriting(text, style, preferences),
                groqService.isAvailable()
                    ? () =>
                        groqService.chat(
                            `Improve this text (style: ${style}):\n\n${text}`,
                            undefined,
                            undefined,
                            preferences
                        )
                    : undefined
            );

            res.json({
                status: "success",
                data: { improved, style },
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * 6. TRANSLATE ENDPOINT
     * Dịch thuật.
     * Route: POST /api/chat/translate
     */
    async translate(req: Request, res: Response, next: NextFunction) {
        try {
            const { text, targetLanguage, preferences } = req.body;

            console.log(
                `🌍 [Translate] Target: ${targetLanguage} | Length: ${text?.length} chars`
            );

            // 🔥 Try Gemini with auto-fallback to Groq
            const tryWithFallback = async (
                geminiOperation: () => Promise<string>,
                groqOperation?: () => Promise<string>
            ): Promise<string> => {
                try {
                    return await geminiOperation();
                } catch (geminiError: any) {
                    console.warn(`⚠️ Gemini error: ${geminiError.message}`);

                    if (groqService.isAvailable() && groqOperation) {
                        console.log("⚡ Switching to Groq fallback...");
                        return await groqOperation();
                    }

                    throw geminiError;
                }
            };

            const translated = await tryWithFallback(
                () => geminiService.translate(text, targetLanguage, preferences),
                groqService.isAvailable()
                    ? () =>
                        groqService.chat(
                            `Translate to ${targetLanguage}:\n\n${text}`,
                            undefined,
                            undefined,
                            preferences
                        )
                    : undefined
            );

            res.json({
                status: "success",
                data: { translated, targetLanguage },
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * 7. GET SESSION DATA
     * Lấy dữ liệu session hiện tại.
     * Route: GET /api/chat/session/:sessionId
     */
    async getSessionData(req: Request, res: Response, next: NextFunction) {
        try {
            const { sessionId } = req.params;
            const { userId } = req.query;

            if (!sessionId) {
                return res.status(400).json({
                    status: "error",
                    message: "Session ID is required",
                });
            }

            console.log(
                `🔍 [Get Session] SessionId: ${sessionId} | UserId: ${
                    userId || "not provided"
                }`
            );

            // Optionally include messages when requested
            const includeMessages = (req.query.includeMessages === 'true');
            const messagesLimit = req.query.messagesLimit ? parseInt(req.query.messagesLimit as string, 10) : 100;

            const session = await SessionService.getSession(
                sessionId,
                userId as string
            );
            if (!session) {
                return res.status(404).json({
                    status: "error",
                    message: "Session not found or access denied",
                });
            }

            let messages: any[] | undefined = undefined;
            if (includeMessages) {
                try {
                    messages = await SessionService.getMessages(sessionId, userId as string, messagesLimit);
                } catch (err) {
                    console.warn(`⚠️ Could not fetch messages for session ${sessionId}:`, err);
                    messages = [];
                }

                // If there are no stored messages but context exists (older sessions), synthesize a system message
                if ((!messages || messages.length === 0) && session.context) {
                    messages = [
                        {
                            sender: 'system',
                            content: session.context,
                            createdAt: session.createdAt || new Date(),
                            metadata: { synthesizedFromContext: true },
                        },
                    ];
                }
            }

            res.json({
                status: "success",
                data: {
                    sessionId: session.sessionId,
                    context: session.context,
                    files: session.files.map((f: any) => ({
                        fileName: f.fileName,
                        mimeType: f.mimeType,
                        size: f.size,
                        uploadedAt: session.createdAt,
                        extractedText: f.extractedText || undefined,
                    })),
                    lastAccessed: session.lastAccessed,
                    metadata: session.metadata,
                    summary: {
                        hasContext: !!session.context,
                        contextLength: session.context?.length || 0,
                        filesCount: session.files.length,
                        totalFilesSize: session.files.reduce(
                            (sum, file) => sum + file.size,
                            0
                        ),
                    },
                    messages,
                },
            });
        } catch (error) {
            console.error("❌ Error getting session data:", error);
            next(error);
        }
    }

    /**
     * 8. UPDATE SESSION CONTEXT
     * Cập nhật context cho session.
     * Route: PUT /api/chat/session/:sessionId/context
     */
    async updateSessionContext(req: Request, res: Response, next: NextFunction) {
        try {
            const { sessionId } = req.params;
            const { context, userId } = req.body;

            if (!sessionId || !context) {
                return res.status(400).json({
                    status: "error",
                    message: "Session ID and context are required",
                });
            }

            console.log(
                `📝 [Update Context] SessionId: ${sessionId} | ContextLength: ${context.length}`
            );

            const result = await SessionService.updateContext(
                sessionId,
                context,
                userId
            );

            if (!result) {
                return res.status(404).json({
                    status: "error",
                    message: "Session not found or access denied",
                });
            }

            res.json({
                status: "success",
                data: {
                    sessionId: result.sessionId,
                    context: result.context,
                    updatedAt: result.updatedAt,
                },
            });
        } catch (error) {
            console.error("❌ Error updating session context:", error);
            next(error);
        }
    }

    /**
     * 9. CLEAR SESSION CONTEXT
     * Xóa context của session.
     * Route: DELETE /api/chat/session/:sessionId/context
     */
    async clearSessionContext(req: Request, res: Response, next: NextFunction) {
        try {
            const { sessionId } = req.params;
            const { userId } = req.body;

            if (!sessionId) {
                return res.status(400).json({
                    status: "error",
                    message: "Session ID is required",
                });
            }

            console.log(`🗑️ [Clear Context] SessionId: ${sessionId}`);

            const result = await SessionService.updateContext(sessionId, "", userId);

            if (!result) {
                return res.status(404).json({
                    status: "error",
                    message: "Session not found or access denied",
                });
            }

            res.json({
                status: "success",
                data: {
                    sessionId: result.sessionId,
                    message: "Context cleared successfully",
                },
            });
        } catch (error) {
            console.error("❌ Error clearing session context:", error);
            next(error);
        }
    }

    /**
     * 10. PREFERENCES CONFIG
     * Lấy cấu hình mặc định cho Frontend.
     * Route: GET /api/chat/preferences
     */
    async getDefaultPreferences(req: Request, res: Response, next: NextFunction) {
        res.json({
            status: "success",
            data: {
                availableOptions: {
                    tone: ["formal", "casual", "friendly", "professional", "witty"],
                    responseLength: ["concise", "detailed", "comprehensive"],
                    expertise: ["beginner", "intermediate", "expert"],
                },
                defaultPreferences: {
                    tone: "professional",
                    responseLength: "detailed",
                    expertise: "intermediate",
                },
            },
        });
    }

    
    async getUserSessions(req: Request, res: Response, next: NextFunction) {
        try {
            const { userId } = req.query;
            if (!userId || typeof userId !== 'string') {
                return res.status(400).json({ status: 'error', message: 'userId query param is required' });
            }

            const sessions = await SessionService.getUserSessions(userId as string);

            const mapped = sessions.map(s => {
                // Prefer the first assistant reply as the session title when available
                const firstAssistant = (s as any).messages?.find((m: any) => m && m.sender === 'assistant' && m.content && m.content.trim().length > 0);
                let title = '';
                if (firstAssistant && firstAssistant.content) {
                    title = String(firstAssistant.content).replace(/\s+/g, ' ').trim();
                    if (title.length > 60) title = title.substring(0, 60) + '...';
                } else if (s.context) {
                    title = s.context.substring(0, 60) + (s.context.length > 60 ? '...' : '');
                } else {
                    title = `Session ${s.sessionId.substring(0, 8)}`;
                }

                return {
                    sessionId: s.sessionId,
                    title,
                    hasContext: !!s.context,
                    hasFiles: !!(s.files && s.files.length > 0),
                    filesCount: s.files?.length || 0,
                    lastAccessed: s.lastAccessed,
                    metadata: s.metadata,
                };
            });

            res.json({ status: 'success', data: mapped });
        } catch (error) {
            console.error('❌ Error getting user sessions:', error);
            next(error);
        }
    }

    /**
     * Backfill a specific session (convert context into a stored message if needed)
     * Route: POST /api/chat/session/:sessionId/backfill
     */
    async backfillSession(req: Request, res: Response, next: NextFunction) {
        try {
            const { sessionId } = req.params;
            const { userId } = req.query;

            if (!sessionId) {
                return res.status(400).json({ status: 'error', message: 'sessionId is required' });
            }

            const msg = await SessionService.backfillSession(sessionId, userId as string | undefined);

            if (!msg) {
                return res.json({ status: 'success', data: { backfilled: false, message: 'No backfill required' } });
            }

            res.json({ status: 'success', data: { backfilled: true, message: 'Session backfilled', createdMessage: msg } });
        } catch (error) {
            console.error('❌ Error backfilling session:', error);
            next(error);
        }
    }

    // Backfill all sessions for a user (convenience/admin endpoint)
    async backfillUserSessions(req: Request, res: Response, next: NextFunction) {
        try {
            const { userId } = req.body;
            if (!userId || typeof userId !== 'string') {
                return res.status(400).json({ status: 'error', message: 'userId is required in body' });
            }

            const results = await SessionService.backfillSessionsForUser(userId);
            res.json({ status: 'success', data: { results } });
        } catch (error) {
            console.error('❌ Error backfilling user sessions:', error);
            next(error);
        }
    }
}

export const chatController = new ChatController();
export { upload };
