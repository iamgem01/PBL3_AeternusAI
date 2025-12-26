import Groq from "groq-sdk";
import dotenv from "dotenv";
import { UserPreferences, FileData } from "./gemini.service.js";

dotenv.config();

// --- HELPER FUNCTIONS ---
function getGroqApiKeys(): string[] {
    const keys: string[] = [];
    if (process.env.GROQ_API_KEY) keys.push(process.env.GROQ_API_KEY);

    let index = 1;
    while (process.env[`GROQ_API_KEY_${index}`]) {
        keys.push(process.env[`GROQ_API_KEY_${index}`]!);
        index++;
    }

    if (keys.length === 0) {
        console.warn("⚠️ No GROQ_API_KEY found, Groq service disabled");
        return [];
    }
    return keys;
}

function isQuotaError(error: any): boolean {
    const msg = error?.message?.toLowerCase() || "";
    const status = error?.status || error?.code;
    return (
        msg.includes("rate") ||
        msg.includes("limit") ||
        msg.includes("quota") ||
        msg.includes("429") ||
        status === 429
    );
}

// Small helper to safely truncate previews
function truncate(s: string, n: number) {
    if (!s) return "";
    return s.length > n ? s.substring(0, n) + '...' : s;
}

// --- GROQ SERVICE ---
export class GroqService {
    private apiKeys: string[];
    private currentKeyIndex: number = 0;
    private failedKeys: Set<number> = new Set();
    private lastResetTime: number = Date.now();

    private readonly defaultModel =
        process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

    constructor() {
        this.apiKeys = getGroqApiKeys();
        if (this.apiKeys.length > 0) {
            console.log(
                `✨ Groq Service Ready | Keys: ${this.apiKeys.length} | Model: ${this.defaultModel}`
            );
        }
    }

    isAvailable(): boolean {
        return this.apiKeys.length > 0;
    }

    private getClient() {
        return new Groq({ apiKey: this.apiKeys[this.currentKeyIndex] });
    }

    private buildSystemPrompt(pref?: UserPreferences): string {
        let prompt = `Bạn là trợ lý AI thông minh và hữu ích. Trả lời bằng HTML thuần túy (không markdown).

QUY TẮC FORMAT:
- Dùng <h3> cho tiêu đề chính, <h4> cho tiêu đề phụ
- Dùng <strong> để in đậm
- Dùng <ul><li> cho danh sách
- Dùng <p> cho đoạn văn
- KHÔNG dùng code blocks, markdown, hoặc backticks
- Giữ response ngắn gọn, súc tích`;

        if (pref?.tone) prompt += `\n- Tone: ${pref.tone}`;
        if (pref?.responseLength) prompt += `\n- Độ dài: ${pref.responseLength}`;
        if (pref?.language) prompt += `\n- Ngôn ngữ: ${pref.language}`;

        return prompt;
    }

    private async tryWithFallback<T>(operation: () => Promise<T>): Promise<T> {
        const maxAttempts = this.apiKeys.length + 1;

        // Reset failed keys every minute
        if (Date.now() - this.lastResetTime > 60000) {
            this.failedKeys.clear();
            this.lastResetTime = Date.now();
        }

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            try {
                // Skip failed keys
                while (
                    this.failedKeys.has(this.currentKeyIndex) &&
                    this.failedKeys.size < this.apiKeys.length
                    ) {
                    this.currentKeyIndex =
                        (this.currentKeyIndex + 1) % this.apiKeys.length;
                }

                console.log(`🔑 Using Groq Key #${this.currentKeyIndex}`);
                return await operation();
            } catch (error: any) {
                if (isQuotaError(error)) {
                    console.warn(
                        `⚠️ Groq Quota Exceeded Key #${this.currentKeyIndex} (${
                            attempt + 1
                        }/${maxAttempts})`
                    );
                    this.failedKeys.add(this.currentKeyIndex);
                    this.currentKeyIndex =
                        (this.currentKeyIndex + 1) % this.apiKeys.length;

                    if (this.failedKeys.size >= this.apiKeys.length) {
                        throw new Error("All Groq API keys exhausted");
                    }
                } else {
                    throw error;
                }
            }
        }

        throw new Error("Groq service unavailable");
    }

    async chat(
        message: string,
        context?: string,
        files?: FileData[],
        pref?: UserPreferences
    ): Promise<string> {
        if (!this.isAvailable()) {
            throw new Error("Groq service not configured");
        }

        let userMessage = message;

        if (context) {
            userMessage = `CONTEXT:\n${context}\n\nQUESTION: ${message}`;
        }

        if (files && files.length > 0) {
            let fileSummary = `(User attached ${files.length} files: ${files.map(f => f.fileName).join(', ')})\n\n`;
            for (const f of files) {
                if (f.extractedText && f.extractedText.trim().length > 0) {
                    fileSummary += `---\nFile: ${f.fileName}\nExtract Preview:\n${truncate(f.extractedText, 1500)}\n`;
                }
            }
            userMessage = fileSummary + "\n" + userMessage;
        }

        return this.tryWithFallback(async () => {
            const groq = this.getClient();

            const response = await groq.chat.completions.create({
                model: this.defaultModel,
                messages: [
                    { role: "system", content: this.buildSystemPrompt(pref) },
                    { role: "user", content: userMessage },
                ],
                temperature: 0.7,
                max_tokens: 2048,
            });

            return response.choices[0]?.message?.content || "No response";
        });
    }
}

export const groqService = new GroqService();
