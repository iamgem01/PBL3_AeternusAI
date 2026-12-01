import type { Item } from "../types/Item";
import { recentlyVisited, upcomingEvents } from "./mockData";

export async function fetchItemsByCategory(category: string): Promise<Item[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      switch (category) {
        case "recent":
          resolve(recentlyVisited);
          break;
        case "learn":
          resolve([]);
          break;
        case "event":
          resolve(upcomingEvents);
          break;
        default:
          resolve([]);
      }
    }, 400);
  });
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || `${import.meta.env.VITE_AI_SERVICE_URL || "http://localhost:3001"}/api`;

export interface UserPreferences {
  tone?: 'professional' | 'casual' | 'friendly' | 'technical';
  responseLength?: 'concise' | 'detailed' | 'comprehensive';
  expertise?: 'beginner' | 'intermediate' | 'expert';
}

export interface ChatMessageRequest {
  message: string;
  action?: "chat" | "summarize" | "note" | "explain" | "improve" | "translate";
  context?: string;
  targetLanguage?: string;
  files?: File[];
  preferences?: UserPreferences;
  sessionId?: string;
  userId?: string;
}

export interface ChatMessageResponse {
  status: string;
  data: {
    response: string;
    action: string;
    sessionId: string;
    timestamp: string;
    metadata?: any;
  };
}

export interface SummarizeRequest {
  text: string;
  maxLength?: number;
}

export interface SummarizeResponse {
  status: string;
  data: {
    original: string;
    summary: string;
    maxLength: number;
  };
}

export interface NoteRequest {
  text: string;
}

export interface NoteResponse {
  status: string;
  data: {
    original: string;
    note: string;
  };
}

export interface ExplainRequest {
  text: string;
}

export interface ExplainResponse {
  status: string;
  data: {
    original: string;
    explanation: string;
  };
}

export interface ImproveRequest {
  text: string;
  style?: "formal" | "casual" | "academic" | "professional";
}

export interface ImproveResponse {
  status: string;
  data: {
    original: string;
    improved: string;
    style: string;
  };
}

export interface TranslateRequest {
  text: string;
  targetLanguage?: string;
}

export interface TranslateResponse {
  status: string;
  data: {
    original: string;
    translated: string;
    targetLanguage: string;
  };
}

export interface DefaultPreferencesResponse {
  status: string;
  data: {
    defaultPreferences: UserPreferences;
  };
}

export interface SessionDataResponse {
  status: string;
  data: {
    sessionId: string;
    context?: string;
    files: Array<{
      fileName: string;
      mimeType: string;
      size: number;
    }>;
    lastAccessed: Date;
    metadata: {
      userId?: string;
      action?: string;
    };
  };
}

class ApiError extends Error {
  statusCode?: number;
  errors?: Array<{ field: string; message: string }>;

  constructor(
    message: string,
    statusCode?: number,
    errors?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  const config: RequestInit = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(
        data.message || "Có lỗi xảy ra",
        response.status,
        data.errors
      );
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError("Không thể kết nối đến server. Vui lòng thử lại sau.");
  }
}

export const apiService = {
  async sendMessage(request: ChatMessageRequest): Promise<ChatMessageResponse> {
    const formData = new FormData();
    
    const messageText = request.message?.trim() || '';
    if (!messageText && (!request.files || request.files.length === 0)) {
      throw new ApiError('Message or files are required', 400);
    }
    
    formData.append('message', messageText);

    if (request.action) {
      formData.append('action', request.action);
    }

    // 🔥 Gửi sessionId nếu có
    if (request.sessionId) {
      formData.append('sessionId', request.sessionId);
      console.log('📌 Using existing sessionId:', request.sessionId);
    }

    if (request.userId) {
      formData.append('userId', request.userId);
    }

    // 🔥 CHỈ gửi context nếu được chỉ định
    if (request.context) {
      formData.append('context', request.context);
      console.log('📝 Sending context (length):', request.context.length);
    }

    if (request.targetLanguage) {
      formData.append('targetLanguage', request.targetLanguage);
    }

    if (request.preferences) {
      formData.append('preferences', JSON.stringify(request.preferences));
    }

    // 🔥 CHỈ gửi files nếu có
    if (request.files && request.files.length > 0) {
      request.files.forEach((file) => {
        formData.append('files', file);
      });
      console.log('📎 Sending files:', request.files.length);
    }

    const url = `${API_BASE_URL}/chat/message`;

    console.log('📤 Sending FormData:', {
      message: messageText.substring(0, 50) + (messageText.length > 50 ? '...' : ''),
      action: request.action,
      hasContext: !!request.context,
      hasPreferences: !!request.preferences,
      hasSessionId: !!request.sessionId,
      filesCount: request.files?.length || 0
    });

    try {
      const response = await fetch(url, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
        if (!response.ok) { // Handles HTTP status codes outside the 200-299 range
            let errorData;
            try {
                // Attempt to parse JSON even on non-2xx responses, as some APIs send error details in JSON
                errorData = await response.json();
                console.error('Server responded with an error:', errorData);
            } catch (e) {
                // If parsing fails (e.g., server returned HTML for 500), log the raw text
                const errorText = await response.text();
                console.error(`Server responded with status ${response.status} but no valid JSON:`, errorText);
            }
            throw new ApiError(errorData?.message || `Server error: ${response.statusText}`, response.status);
        }

        let data;
        try {
            data = await response.json();
        } catch (parseError) {
            console.error('❌ Failed to parse response from successful request:', parseError);
            throw new ApiError("Server trả về dữ liệu không hợp lệ", response.status);
        }


      if (!response.ok) {
        console.error('❌ Server error response:', data);
        throw new ApiError(
          data.message || "Có lỗi xảy ra",
          response.status,
          data.errors
        );
      }

      console.log('✅ Response received:', {
        status: data.status,
        sessionId: data.data.sessionId,
        responseLength: data.data.response?.length || 0
      });

      return data;
    } catch (error) {
      console.error('❌ Request failed:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError("Không thể kết nối đến server. Vui lòng thử lại sau.");
    }
  },

  async getSessionData(sessionId: string, includeMessages: boolean = false, messagesLimit: number = 100): Promise<SessionDataResponse & { messages?: any[] }> {
    try {
      const qs = includeMessages ? `?includeMessages=true&messagesLimit=${messagesLimit}` : '';
      const response = await fetch(`${API_BASE_URL}/chat/session/${sessionId}${qs}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new ApiError(
          data.message || "Không thể lấy thông tin session",
          response.status
        );
      }

      console.log('✅ Session data retrieved:', {
        sessionId: data.data.sessionId,
        hasContext: !!data.data.context,
        filesCount: data.data.files?.length || 0
      });

      return data;
    } catch (error) {
      console.error('❌ Failed to get session data:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError("Không thể lấy thông tin session");
    }
  },

  async getUserSessions(userId: string): Promise<{ status: string; data: any[] }> {
    try {
      const response = await fetch(`${API_BASE_URL}/chat/sessions?userId=${encodeURIComponent(userId)}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) throw new ApiError(data.message || 'Không thể lấy sessions', response.status);
      return data;
    } catch (error) {
      console.error('❌ Failed to get user sessions:', error);
      if (error instanceof ApiError) throw error;
      throw new ApiError('Không thể lấy sessions');
    }
  },

  async backfillSession(sessionId: string, userId?: string): Promise<{ status: string; data: any }> {
    try {
      const q = userId ? `?userId=${encodeURIComponent(userId)}` : '';
      const response = await fetch(`${API_BASE_URL}/chat/session/${sessionId}/backfill${q}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) throw new ApiError(data.message || 'Không thể backfill session', response.status);
      return data;
    } catch (error) {
      console.error('❌ Failed to backfill session:', error);
      if (error instanceof ApiError) throw error;
      throw new ApiError('Không thể backfill session');
    }
  },

  async getDefaultPreferences(): Promise<DefaultPreferencesResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/chat/preferences`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.status === 404) {
        console.log('ℹ️ Preferences endpoint not available, using defaults');
        return {
          status: 'success',
          data: {
            defaultPreferences: {
              tone: 'professional',
              responseLength: 'detailed',
              expertise: 'intermediate'
            }
          }
        };
      }

      const data = await response.json();

      if (!response.ok) {
        throw new ApiError(
          data.message || "Có lỗi xảy ra",
          response.status
        );
      }

      return data;
    } catch (error) {
      console.log('ℹ️ Using default preferences due to error:', error instanceof ApiError ? error.message : 'Network error');
      return {
        status: 'success',
        data: {
          defaultPreferences: {
            tone: 'professional',
            responseLength: 'detailed',
            expertise: 'intermediate'
          }
        }
      };
    }
  },

  async summarize(request: SummarizeRequest): Promise<SummarizeResponse> {
    return fetchAPI<SummarizeResponse>("/chat/summarize", {
      method: "POST",
      body: JSON.stringify(request),
    });
  },

  async createNote(request: NoteRequest): Promise<NoteResponse> {
    return fetchAPI<NoteResponse>("/chat/note", {
      method: "POST",
      body: JSON.stringify(request),
    });
  },

  async explain(request: ExplainRequest): Promise<ExplainResponse> {
    return fetchAPI<ExplainResponse>("/chat/explain", {
      method: "POST",
      body: JSON.stringify(request),
    });
  },

  async improveWriting(request: ImproveRequest): Promise<ImproveResponse> {
    return fetchAPI<ImproveResponse>("/chat/improve", {
      method: "POST",
      body: JSON.stringify(request),
    });
  },

  async translate(request: TranslateRequest): Promise<TranslateResponse> {
    return fetchAPI<TranslateResponse>("/chat/translate", {
      method: "POST",
      body: JSON.stringify(request),
    });
  },
};

const USER_SERVICE_URL = import.meta.env.VITE_USER_SERVICE_URL || "http://localhost:5000";

export const userApi = {
  async login(email: string, password: string) {
    const response = await fetch(`${USER_SERVICE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) {
      throw new Error('Login failed');
    }
    
    return response.json();
  },

  async register(userData: any) {
    const response = await fetch(`${USER_SERVICE_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(userData),
    });
    
    if (!response.ok) {
      throw new Error('Registration failed');
    }
    
    return response.json();
  },

  async logout() {
    return fetch(`${USER_SERVICE_URL}/api/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  },

  async getProfile() {
    const response = await fetch(`${USER_SERVICE_URL}/api/auth/profile`, {
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Failed to get profile');
    }
    
    return response.json();
  },
};

export { ApiError };