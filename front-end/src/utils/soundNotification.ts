import type { NotificationSound } from "@/types/notification";

/**
 * Utility để phát âm thanh thông báo
 */
class SoundNotificationPlayer {
    private audioContext: AudioContext | null = null;
    private enabled: boolean = true;

    constructor() {
        // AudioContext will be initialized on first play
    }

    /**
     * Initialize AudioContext nếu chưa có
     */
    private initAudioContext() {
        if (!this.audioContext && typeof window !== "undefined") {
            this.audioContext = new (window.AudioContext ||
                (window as any).webkitAudioContext)();
            console.log("🔊 AudioContext initialized");
        }
    }

    /**
     * Bật/tắt âm thanh
     */
    setEnabled(enabled: boolean) {
        this.enabled = enabled;
        localStorage.setItem("notificationSoundEnabled", String(enabled));
    }

    /**
     * Kiểm tra trạng thái âm thanh
     */
    isEnabled(): boolean {
        const stored = localStorage.getItem("notificationSoundEnabled");
        return stored !== null ? stored === "true" : this.enabled;
    }

    /**
     * Phát âm thanh thông báo
     */
    async play(soundType: NotificationSound = "default") {
        if (!this.isEnabled() || soundType === "none") {
            return;
        }

        try {
            // Initialize AudioContext if needed
            this.initAudioContext();

            if (!this.audioContext) {
                console.warn("⚠️ AudioContext not available");
                return;
            }

            // Resume AudioContext nếu bị suspended (do browser policy)
            if (this.audioContext.state === "suspended") {
                await this.audioContext.resume();
            }

            // Tạo oscillator cho âm thanh
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            // Thiết lập tham số âm thanh dựa trên loại
            const params = this.getSoundParams(soundType);

            oscillator.type = params.type;
            oscillator.frequency.setValueAtTime(
                params.frequency,
                this.audioContext.currentTime
            );

            // Envelope ADSR đơn giản
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(
                params.volume,
                this.audioContext.currentTime + 0.01
            );
            gainNode.gain.exponentialRampToValueAtTime(
                0.01,
                this.audioContext.currentTime + params.duration
            );

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + params.duration);

            console.log("🔊 Playing notification sound:", soundType);
        } catch (error) {
            console.error("❌ Error playing notification sound:", error);
        }
    }

    /**
     * Lấy tham số âm thanh theo loại
     */
    private getSoundParams(soundType: NotificationSound) {
        switch (soundType) {
            case "reminder":
                return {
                    type: "sine" as OscillatorType,
                    frequency: 800,
                    volume: 0.3,
                    duration: 0.2,
                };
            case "alert":
                return {
                    type: "square" as OscillatorType,
                    frequency: 1000,
                    volume: 0.4,
                    duration: 0.15,
                };
            case "success":
                return {
                    type: "sine" as OscillatorType,
                    frequency: 600,
                    volume: 0.25,
                    duration: 0.25,
                };
            default: // 'default'
                return {
                    type: "sine" as OscillatorType,
                    frequency: 700,
                    volume: 0.3,
                    duration: 0.2,
                };
        }
    }

    /**
     * Phát âm thanh reminder đặc biệt (2 nốt)
     */
    async playReminderDouble() {
        if (!this.isEnabled()) {
            return;
        }

        try {
            // Initialize AudioContext if needed
            this.initAudioContext();

            if (!this.audioContext) {
                console.warn("⚠️ AudioContext not available");
                return;
            }

            await this.audioContext.resume();

            // Nốt đầu tiên
            const osc1 = this.audioContext.createOscillator();
            const gain1 = this.audioContext.createGain();
            osc1.connect(gain1);
            gain1.connect(this.audioContext.destination);

            osc1.type = "sine";
            osc1.frequency.setValueAtTime(800, this.audioContext.currentTime);
            gain1.gain.setValueAtTime(0, this.audioContext.currentTime);
            gain1.gain.linearRampToValueAtTime(
                0.3,
                this.audioContext.currentTime + 0.01
            );
            gain1.gain.exponentialRampToValueAtTime(
                0.01,
                this.audioContext.currentTime + 0.15
            );

            osc1.start(this.audioContext.currentTime);
            osc1.stop(this.audioContext.currentTime + 0.15);

            // Nốt thứ hai (cao hơn, sau 0.1s)
            const osc2 = this.audioContext.createOscillator();
            const gain2 = this.audioContext.createGain();
            osc2.connect(gain2);
            gain2.connect(this.audioContext.destination);

            osc2.type = "sine";
            osc2.frequency.setValueAtTime(1000, this.audioContext.currentTime + 0.1);
            gain2.gain.setValueAtTime(0, this.audioContext.currentTime + 0.1);
            gain2.gain.linearRampToValueAtTime(
                0.3,
                this.audioContext.currentTime + 0.11
            );
            gain2.gain.exponentialRampToValueAtTime(
                0.01,
                this.audioContext.currentTime + 0.3
            );

            osc2.start(this.audioContext.currentTime + 0.1);
            osc2.stop(this.audioContext.currentTime + 0.3);

            console.log("🔊 Playing double reminder sound");
        } catch (error) {
            console.error("❌ Error playing double reminder sound:", error);
        }
    }
}

// Export singleton instance
export const soundPlayer = new SoundNotificationPlayer();

// Helper function để phát âm thanh dễ dàng
export const playNotificationSound = (soundType?: NotificationSound) => {
    if (soundType === "reminder") {
        soundPlayer.playReminderDouble();
    } else if (soundType) {
        soundPlayer.play(soundType);
    }
};
