import cron from "node-cron";
import axios from "axios";
import Event from "../models/Event";

const NOTIFICATION_SERVICE_URL =
    process.env.NOTIFICATION_SERVICE_URL || "http://localhost:5004";
const CHECK_INTERVAL = "* * * * *"; // Every minute

interface ReminderEvent {
    eventId: string;
    userId: string;
    title: string;
    startDate: Date;
    location?: string;
    reminderType?: "ontime" | "5min" | "15min";
}

class ReminderService {
    private notifiedEvents: Set<string> = new Set();

    /**
     * Start the reminder scheduler
     */
    start() {
        console.log("🔔 Starting calendar reminder service...");

        // Check immediately on start (for testing)
        console.log("🚀 Running initial check...");
        this.checkUpcomingEvents();

        // Check for upcoming events every minute
        cron.schedule(CHECK_INTERVAL, async () => {
            await this.checkUpcomingEvents();
        });

        // Clean up notified events daily at midnight
        cron.schedule("0 0 * * *", () => {
            this.notifiedEvents.clear();
            console.log("🧹 Cleared notified events cache");
        });

        console.log("✅ Reminder service started successfully");
    }

    /**
     * Check for events starting on time and in 5 minutes
     */
    private async checkUpcomingEvents() {
        try {
            const now = new Date();
            console.log(
                `⏰ [Reminder] Checking for upcoming events at ${now.toLocaleTimeString(
                    "vi-VN"
                )}`
            );

            // Check for on-time reminders (events starting now)
            await this.checkAndSendReminders(now, 0, "ontime");

            // Check for 5-minute reminders
            await this.checkAndSendReminders(now, 5, "5min");
            await this.checkAndSendReminders(now, 15, "15min");
        } catch (error) {
            console.error("❌ Error checking upcoming events:", error);
        }
    }

    /**
     * Check and send reminders for a specific time window
     */
    private async checkAndSendReminders(
        now: Date,
        minutesBefore: number,
        reminderType: "ontime" | "5min" | "15min"
    ) {
        try {
            const startTime = new Date(now.getTime() + minutesBefore * 60 * 1000);
            const endTime = new Date(now.getTime() + (minutesBefore + 1) * 60 * 1000);

            console.log(
                `🔍 [${reminderType}] Checking events between ${startTime.toLocaleTimeString(
                    "vi-VN"
                )} and ${endTime.toLocaleTimeString("vi-VN")}`
            );

            // Find events starting in the specified time window
            const upcomingEvents = await Event.find({
                isDeleted: false,
                startDate: {
                    $gte: startTime,
                    $lt: endTime,
                },
            }).lean();

            console.log(`📅 [${reminderType}] Found ${upcomingEvents.length} events`);

            if (upcomingEvents.length > 0) {
                console.log(
                    `🔔 Sending ${upcomingEvents.length} ${reminderType} reminders`
                );

                for (const event of upcomingEvents) {
                    await this.sendReminder({
                        eventId: event._id.toString(),
                        userId: event.createdBy,
                        title: event.title,
                        startDate: event.startDate,
                        location: event.location,
                        reminderType,
                    });
                }
            }
        } catch (error) {
            console.error(`❌ Error checking ${reminderType} reminders:`, error);
        }
    }

    /**
     * Send reminder notification
     */
    private async sendReminder(event: ReminderEvent) {
        // Create unique key for each reminder type
        const notificationKey = `${event.eventId}-${event.startDate.getTime()}-${
            event.reminderType
        }`;

        if (this.notifiedEvents.has(notificationKey)) {
            return;
        }

        try {
            const startTimeStr = new Date(event.startDate).toLocaleTimeString(
                "vi-VN",
                {
                    hour: "2-digit",
                    minute: "2-digit",
                }
            );

            const locationInfo = event.location ? ` tại ${event.location}` : "";

            // Customize message based on reminder type
            const messageText =
                event.reminderType !== "ontime"
                    ? `Sự kiện sẽ bắt đầu trong ${event.reminderType === "15min" ? 15 : 5} phút`
                    : `Sự kiện đang bắt đầu`;
            const urgencyIcon = event.reminderType !== "ontime" ? "⏰" : "🔔";
            const priority = event.reminderType !== "ontime" ? "urgent" : "high";

            // Create notification via notification-service
            await axios.post(
                `${NOTIFICATION_SERVICE_URL}/api/notifications`,
                {
                    userId: event.userId,
                    type: "CALENDAR_REMINDER",
                    title: `${urgencyIcon} ${messageText}`,
                    message: `"${event.title}" sẽ bắt đầu lúc ${startTimeStr}${locationInfo}`,
                    priority: priority,
                    sound: "reminder",
                    relatedId: event.eventId,
                    relatedType: "event",
                    metadata: {
                        eventTitle: event.title,
                        startDate: event.startDate,
                        location: event.location,
                        reminderType: event.reminderType,
                    },
                    actions: [
                        {
                            label: "Xem chi tiết",
                            url: `/calendar?event=${event.eventId}`,
                            primary: true,
                        },
                        {
                            label: "Đóng",
                            action: "dismiss",
                        },
                    ],
                },
                {
                    headers: {
                        "X-User-Id": event.userId,
                        "Content-Type": "application/json",
                    },
                }
            );

            // Mark as notified
            this.notifiedEvents.add(notificationKey);

            console.log(
                `✅ Sent ${event.reminderType} reminder for event: ${event.title} (${event.eventId})`
            );
        } catch (error) {
            console.error(
                `❌ Failed to send reminder for event ${event.eventId}:`,
                error
            );
        }
    }

    /**
     * Manually trigger reminder for an event
     */
    async sendManualReminder(eventId: string, userId: string) {
        try {
            const event = await Event.findOne({
                _id: eventId,
                createdBy: userId,
                isDeleted: false,
            }).lean();

            if (!event) {
                throw new Error("Event not found");
            }

            await this.sendReminder({
                eventId: event._id.toString(),
                userId: event.createdBy,
                title: event.title,
                startDate: event.startDate,
                location: event.location,
                reminderType: "5min",
            });

            return { success: true, message: "Reminder sent successfully" };
        } catch (error) {
            console.error("❌ Failed to send manual reminder:", error);
            throw error;
        }
    }
}

export default new ReminderService();
