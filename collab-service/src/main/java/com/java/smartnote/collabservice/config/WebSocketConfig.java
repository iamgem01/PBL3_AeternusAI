package com.java.smartnote.collabservice.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    @Value("${app.frontend.url:http://localhost:3000}")
    private String frontendUrl;


    /**
     * Đăng ký WebSocket endpoint cho STOMP
     * Frontend sẽ kết nối tới: ws://localhost:8083/ws-collab
     */
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws-collab")
                .setAllowedOrigins(frontendUrl)
                .withSockJS();  // Fallback cho browsers không support WebSocket
        
        System.out.println("✅ STOMP WebSocket endpoint registered: /ws-collab");
    }

    /**
     * Cấu hình message broker
     * - /app: Prefix cho messages từ Client → Server
     * - /topic: Prefix cho messages từ Server → Client (broadcast)
     */
    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // Client gửi message tới: /app/ws/note.edit/{noteId}
        registry.setApplicationDestinationPrefixes("/app");

        // Server broadcast message tới: /topic/note/{noteId}
        registry.enableSimpleBroker("/topic");
        
        System.out.println("✅ Message broker configured:");
        System.out.println("   - Client sends to: /app/ws/*");
        System.out.println("   - Server broadcasts to: /topic/note/*");
    }
}