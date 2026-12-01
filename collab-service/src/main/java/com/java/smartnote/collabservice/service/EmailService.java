package com.java.smartnote.collabservice.service;

import com.java.smartnote.collabservice.model.Invitation;
import com.java.smartnote.collabservice.model.Note;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class EmailService {
    private final JavaMailSender mailSender;
    private final NoteService noteService;
    private final RestTemplate restTemplate;
    private final String frontendUrl;
    private final String fromEmail;
    private final String provider;
    private final String resendApiKey;
    
    public EmailService(JavaMailSender mailSender, NoteService noteService, RestTemplate restTemplate,
                        @Value("${app.frontend.url:http://localhost:3000}") String frontendUrl,
                        @Value("${spring.mail.username}") String fromEmail,
                        @Value("${EMAIL_PROVIDER:smtp}") String provider,
                        @Value("${RESEND_API_KEY:}") String resendApiKey) {
        this.mailSender = mailSender;
        this.noteService = noteService;
        this.restTemplate = restTemplate;
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
        this.fromEmail = fromEmail;
        this.provider = provider;
        this.resendApiKey = resendApiKey;
    }
    
    public void sendInvitationEmail(Invitation invitation) {
        Note note = noteService.getNoteById(invitation.getNoteId());
        String title = note != null ? note.getTitle() : "Untitled Document";
        String subject = "You're invited to collaborate on \"" + title + "\"";
        String invitationLink = frontendUrl + "/invitation/accept?token=" + invitation.getToken();
        String text = "Hello,\n\n" + invitation.getInviterEmail()
                + " has invited you to collaborate on the document \"" + title + "\".\n\n"
                + "Click the link below to accept the invitation:\n" + invitationLink
                + "\n\nThis invitation will expire in 7 days.\n\nBest regards,\nAeternus Team";
        if ("resend".equalsIgnoreCase(provider)) {
            if (resendApiKey.isBlank() || fromEmail.isBlank()) {
                throw new IllegalStateException("Set RESEND_API_KEY and EMAIL_FROM to send invitation emails");
            }
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(resendApiKey);
            restTemplate.postForEntity("https://api.resend.com/emails", new HttpEntity<>(Map.of(
                    "from", fromEmail, "to", List.of(invitation.getInviteeEmail()),
                    "subject", subject, "text", text), headers), Map.class);
        } else if ("smtp".equalsIgnoreCase(provider)) {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(invitation.getInviteeEmail());
            message.setSubject(subject);
            message.setText(text);
            mailSender.send(message);
        } else {
            throw new IllegalStateException("Unsupported EMAIL_PROVIDER: " + provider);
        }
    }
}