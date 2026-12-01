package com.java.smartnote.collabservice.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;
import com.java.smartnote.collabservice.websocket.YjsWebSocketHandler;

@Configuration
@EnableWebSocket
public class YjsWebSocketConfig implements WebSocketConfigurer {
    @Value("${app.frontend.url:http://localhost:3000}")
    private String frontendUrl;


    private final YjsWebSocketHandler yjsWebSocketHandler;

    public YjsWebSocketConfig(YjsWebSocketHandler yjsWebSocketHandler) {
        this.yjsWebSocketHandler = yjsWebSocketHandler;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(yjsWebSocketHandler, "/yjs-ws")
                .setAllowedOrigins(frontendUrl);
        
        System.out.println("✅ Yjs Raw WebSocket endpoint registered: /yjs-ws");
        System.out.println("   - Supports direct WebSocket for Yjs collaboration protocol");
    }
}