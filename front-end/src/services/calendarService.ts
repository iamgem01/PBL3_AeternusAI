import { handleResponse } from "./utils";
import type {
    CalendarEvent,
    CreateEventInput,
    UpdateEventInput,
    CalendarFilters,
} from "@/types/calendar";

const CALENDAR_SERVICE_URL =
    import.meta.env.VITE_CALENDAR_SERVICE_URL || "http://localhost:5003";

/**
 * Transform MongoDB event to CalendarEvent (convert _id to id)
 */
const transformEvent = (event: any): CalendarEvent => {
    const { _id, ...rest } = event;
    return {
        id: _id,
        ...rest,
    };
};

/**
 * Transform array of MongoDB events
 */
const transformEvents = (events: any[]): CalendarEvent[] => {
    return events.map(transformEvent);
};

/**
 * Get user ID from localStorage
 */
const getUserId = (): string => {
    try {
        const userData = localStorage.getItem("user");
        if (!userData) throw new Error("User not authenticated");
        const user = JSON.parse(userData);
        if (!user.id) throw new Error("User ID not found");
        console.log("📅 [Calendar] Using user ID:", user.id);
        return user.id;
    } catch (error) {
        console.error("❌ [Calendar] Error getting user ID:", error);
        throw error;
    }
};

/**
 * Get all events for the current user
 */
export const getAllEvents = async (
    filters?: CalendarFilters
): Promise<CalendarEvent[]> => {
    try {
        const userId = getUserId();

        const queryParams = new URLSearchParams();
        if (filters?.startDate) queryParams.append("startDate", filters.startDate);
        if (filters?.endDate) queryParams.append("endDate", filters.endDate);
        if (filters?.noteId) queryParams.append("noteId", filters.noteId);

        const url = `${CALENDAR_SERVICE_URL}/api/events${
            queryParams.toString() ? `?${queryParams.toString()}` : ""
        }`;

        console.log("📅 [Calendar] Fetching events from:", url);
        console.log("📅 [Calendar] Filters:", filters);

        const response = await fetch(url, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "X-User-Id": userId,
            },
            credentials: "include",
        });

        console.log("📅 [Calendar] Response status:", response.status);

        const events = await handleResponse(response);
        console.log("✅ [Calendar] Fetched events:", events.length);
        console.log("📅 [Calendar] First 2 events:", events.slice(0, 2));

        return transformEvents(events);
    } catch (error) {
        console.error("❌ [Calendar] Error fetching events:", error);
        // Return empty array instead of throwing to prevent UI crash
        return [];
    }
};

/**
 * Get a single event by ID
 */
export const getEventById = async (id: string): Promise<CalendarEvent> => {
    try {
        const userId = getUserId();

        console.log("📅 [Calendar] Fetching event:", id);

        const response = await fetch(`${CALENDAR_SERVICE_URL}/api/events/${id}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "X-User-Id": userId,
            },
            credentials: "include",
        });

        const event = await handleResponse(response);
        return transformEvent(event);
    } catch (error) {
        console.error("❌ [Calendar] Error fetching event:", error);
        throw error;
    }
};

/**
 * Create a new event
 */
export const createEvent = async (
    eventData: CreateEventInput
): Promise<CalendarEvent> => {
    try {
        const userId = getUserId();

        console.log("📅 [Calendar] Creating event:", eventData);

        const response = await fetch(`${CALENDAR_SERVICE_URL}/api/events`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-User-Id": userId,
            },
            credentials: "include",
            body: JSON.stringify(eventData),
        });

        const result = await handleResponse(response);
        const transformed = transformEvent(result);
        console.log("✅ [Calendar] Event created successfully:", transformed.id);
        return transformed;
    } catch (error) {
        console.error("❌ [Calendar] Error creating event:", error);
        throw error;
    }
};

/**
 * Update an existing event
 */
export const updateEvent = async (
    id: string,
    eventData: Partial<UpdateEventInput>
): Promise<CalendarEvent> => {
    try {
        const userId = getUserId();

        console.log("📅 [Calendar] Updating event:", id, eventData);

        const response = await fetch(`${CALENDAR_SERVICE_URL}/api/events/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "X-User-Id": userId,
            },
            credentials: "include",
            body: JSON.stringify(eventData),
        });

        const event = await handleResponse(response);
        return transformEvent(event);
    } catch (error) {
        console.error("❌ [Calendar] Error updating event:", error);
        throw error;
    }
};

/**
 * Delete an event
 */
export const deleteEvent = async (id: string): Promise<void> => {
    try {
        const userId = getUserId();

        console.log("📅 [Calendar] Deleting event:", id);

        const response = await fetch(`${CALENDAR_SERVICE_URL}/api/events/${id}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                "X-User-Id": userId,
            },
            credentials: "include",
        });

        await handleResponse(response);
        console.log("✅ [Calendar] Event deleted successfully");
    } catch (error) {
        console.error("❌ [Calendar] Error deleting event:", error);
        throw error;
    }
};

/**
 * Get events for a specific date range (useful for calendar views)
 */
export const getEventsInRange = async (
    startDate: Date,
    endDate: Date
): Promise<CalendarEvent[]> => {
    console.log("📅 [Calendar] Getting events in range:", {
        start: startDate.toISOString(),
        end: endDate.toISOString(),
    });

    return getAllEvents({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
    });
};

/**
 * Get upcoming events (next 7 days)
 */
export const getUpcomingEvents = async (
    days: number = 7
): Promise<CalendarEvent[]> => {
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);

    console.log("📅 [Calendar] Getting upcoming events for next", days, "days");

    return getEventsInRange(startDate, endDate);
};

/**
 * Link an event to a note
 */
export const linkEventToNote = async (
    eventId: string,
    noteId: string
): Promise<CalendarEvent> => {
    console.log("📅 [Calendar] Linking event to note:", { eventId, noteId });
    const updated = await updateEvent(eventId, { noteId });
    return updated;
};

// Google Calendar Integration (will be implemented later)
export const syncWithGoogleCalendar = async (): Promise<{
    success: boolean;
    message: string;
}> => {
    console.warn("⚠️ [Calendar] Google Calendar sync not implemented yet");
    return { success: false, message: "Not implemented" };
};

export const disconnectGoogleCalendar = async (): Promise<void> => {
    console.warn("⚠️ [Calendar] Google Calendar disconnect not implemented yet");
};
