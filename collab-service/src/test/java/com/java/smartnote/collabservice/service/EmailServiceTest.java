package com.java.smartnote.collabservice.service;

import com.java.smartnote.collabservice.model.Invitation;
import com.java.smartnote.collabservice.model.Note;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestTemplate;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

class EmailServiceTest {
    private Invitation invitation() {
        Invitation invite = new Invitation();
        invite.setNoteId("temporary-note");
        invite.setInviterEmail("sender@example.test");
        invite.setInviteeEmail("recipient@example.test");
        invite.setToken("test-token");
        return invite;
    }

    private NoteService notes() {
        Note note = new Note();
        note.setTitle("Test document");
        NoteService notes = mock(NoteService.class);
        when(notes.getNoteById("temporary-note")).thenReturn(note);
        return notes;
    }

    @Test
    void resendUsesHttpsAndTheConfiguredFrontendWithoutCallingSmtp() {
        RestTemplate rest = new RestTemplate();
        MockRestServiceServer server = MockRestServiceServer.bindTo(rest).build();
        server.expect(requestTo("https://api.resend.com/emails"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("Authorization", "Bearer test-key"))
                .andExpect(jsonPath("$.from").value("Aeternus <hello@example.test>"))
                .andExpect(jsonPath("$.to[0]").value("recipient@example.test"))
                .andExpect(jsonPath("$.text").value(org.hamcrest.Matchers.containsString(
                        "https://frontend.example.test/invitation/accept?token=test-token")))
                .andRespond(withSuccess("{\"id\":\"test-message\"}", org.springframework.http.MediaType.APPLICATION_JSON));
        JavaMailSender smtp = mock(JavaMailSender.class);
        new EmailService(smtp, notes(), rest, "https://frontend.example.test/",
                "Aeternus <hello@example.test>", "resend", "test-key").sendInvitationEmail(invitation());
        server.verify();
        verifyNoInteractions(smtp);
    }

    @Test
    void localSmtpRemainsSupported() {
        JavaMailSender smtp = mock(JavaMailSender.class);
        new EmailService(smtp, notes(), new RestTemplate(), "http://localhost:3000",
                "hello@example.test", "smtp", "").sendInvitationEmail(invitation());
        verify(smtp).send(any(SimpleMailMessage.class));
    }

    @Test
    void missingResendKeyFailsBeforeAnyNetworkRequest() {
        RestTemplate rest = mock(RestTemplate.class);
        EmailService service = new EmailService(mock(JavaMailSender.class), notes(), rest,
                "https://frontend.example.test", "hello@example.test", "resend", "");
        assertThrows(IllegalStateException.class, () -> service.sendInvitationEmail(invitation()));
        verifyNoInteractions(rest);
    }
}
