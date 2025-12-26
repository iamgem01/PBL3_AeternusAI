package com.smartnote.noteservice.service;

import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import com.smartnote.noteservice.dto.NoteResponse;
import org.commonmark.node.Node;
import org.commonmark.parser.Parser;
import org.commonmark.renderer.html.HtmlRenderer;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;

@Service
public class ExportService {

    public byte[] exportNoteToPdf(NoteResponse note) throws IOException {
        String markdown = note.getContent();
        if (markdown == null || markdown.isBlank()) {
            markdown = "[Nội dung trống]";
        }

        // Parse markdown to HTML
        Parser parser = Parser.builder().build();
        Node document = parser.parse(markdown);
        HtmlRenderer renderer = HtmlRenderer.builder().build();
        String html = renderer.render(document);

        // Enhanced HTML with better styling and encoding
        String finalHtml = "<!DOCTYPE html>" +
                "<html lang=\"vi\">" +
                "<head>" +
                "<meta charset=\"UTF-8\"/>" +
                "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"/>" +
                "<style>" +
                "@page { " +
                "  size: A4; " +
                "  margin: 2.5cm 2cm; " +
                "}" +
                "* { " +
                "  box-sizing: border-box; " +
                "}" +
                "body { " +
                "  font-family: Arial, 'Segoe UI', Helvetica, sans-serif; " +
                "  font-size: 11pt; " +
                "  line-height: 1.7; " +
                "  color: #2d3748; " +
                "  margin: 0; " +
                "  padding: 0; " +
                "  background: white; " +
                "}" +
                "h1 { " +
                "  font-size: 22pt; " +
                "  font-weight: 700; " +
                "  color: #1a202c; " +
                "  margin: 0 0 24px 0; " +
                "  padding-bottom: 12px; " +
                "  border-bottom: 3px solid #4299e1; " +
                "  line-height: 1.3; " +
                "}" +
                "h2 { " +
                "  font-size: 16pt; " +
                "  font-weight: 600; " +
                "  color: #2d3748; " +
                "  margin: 24px 0 12px 0; " +
                "  line-height: 1.4; " +
                "}" +
                "h3 { " +
                "  font-size: 13pt; " +
                "  font-weight: 600; " +
                "  color: #4a5568; " +
                "  margin: 18px 0 10px 0; " +
                "  line-height: 1.4; " +
                "}" +
                "h4, h5, h6 { " +
                "  font-size: 11pt; " +
                "  font-weight: 600; " +
                "  color: #4a5568; " +
                "  margin: 14px 0 8px 0; " +
                "}" +
                "p { " +
                "  margin: 0 0 12px 0; " +
                "  text-align: justify; " +
                "  orphans: 3; " +
                "  widows: 3; " +
                "}" +
                "strong, b { " +
                "  font-weight: 600; " +
                "  color: #1a202c; " +
                "}" +
                "em, i { " +
                "  font-style: italic; " +
                "}" +
                "a { " +
                "  color: #3182ce; " +
                "  text-decoration: underline; " +
                "}" +
                "ul, ol { " +
                "  margin: 12px 0; " +
                "  padding-left: 32px; " +
                "}" +
                "li { " +
                "  margin: 6px 0; " +
                "  line-height: 1.6; " +
                "}" +
                "ul li { " +
                "  list-style-type: disc; " +
                "}" +
                "ol li { " +
                "  list-style-type: decimal; " +
                "}" +
                "blockquote { " +
                "  border-left: 4px solid #4299e1; " +
                "  margin: 16px 0; " +
                "  padding: 8px 0 8px 16px; " +
                "  color: #4a5568; " +
                "  font-style: italic; " +
                "  background-color: #f7fafc; " +
                "}" +
                "pre { " +
                "  background-color: #f7fafc; " +
                "  border: 1px solid #e2e8f0; " +
                "  border-left: 4px solid #4299e1; " +
                "  padding: 14px; " +
                "  margin: 16px 0; " +
                "  border-radius: 4px; " +
                "  overflow-x: auto; " +
                "  page-break-inside: avoid; " +
                "}" +
                "code { " +
                "  font-family: 'Courier New', Consolas, Monaco, monospace; " +
                "  font-size: 9.5pt; " +
                "  background-color: #f7fafc; " +
                "  padding: 2px 6px; " +
                "  border-radius: 3px; " +
                "  color: #c7254e; " +
                "}" +
                "pre code { " +
                "  background-color: transparent; " +
                "  padding: 0; " +
                "  color: #2d3748; " +
                "}" +
                "table { " +
                "  border-collapse: collapse; " +
                "  width: 100%; " +
                "  margin: 16px 0; " +
                "  page-break-inside: avoid; " +
                "}" +
                "th, td { " +
                "  border: 1px solid #e2e8f0; " +
                "  padding: 10px 12px; " +
                "  text-align: left; " +
                "}" +
                "th { " +
                "  background-color: #f7fafc; " +
                "  font-weight: 600; " +
                "  color: #2d3748; " +
                "}" +
                "tr:nth-child(even) { " +
                "  background-color: #fafafa; " +
                "}" +
                "hr { " +
                "  border: none; " +
                "  border-top: 2px solid #e2e8f0; " +
                "  margin: 24px 0; " +
                "}" +
                "img { " +
                "  max-width: 100%; " +
                "  height: auto; " +
                "  display: block; " +
                "  margin: 16px 0; " +
                "}" +
                ".page-break { " +
                "  page-break-after: always; " +
                "}" +
                "</style>" +
                "</head>" +
                "<body>" +
                "<h1>" + escapeHtml(note.getTitle()) + "</h1>" +
                html +
                "</body></html>";

        try (ByteArrayOutputStream os = new ByteArrayOutputStream()) {
            PdfRendererBuilder builder = new PdfRendererBuilder();
            builder.withHtmlContent(finalHtml, "");
            builder.toStream(os);
            builder.useFastMode();
            builder.run();
            return os.toByteArray();
        } catch (Exception e) {
            System.err.println("❌ Error generating PDF: " + e.getMessage());
            e.printStackTrace();
            throw new IOException("Failed to generate PDF: " + e.getMessage(), e);
        }
    }

    // Helper method để escape HTML
    private String escapeHtml(String text) {
        if (text == null)
            return "";
        return text.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }
}