package jobportal.service;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import java.io.File;

@Service
public class PdfService {

    private static final int MAX_CHARS = 4000;

    public String extractTextFromPdf(String filePath) {
        try (PDDocument document = PDDocument.load(new File(filePath))) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);

            if (text == null || text.trim().isEmpty()) {
                throw new RuntimeException("Could not read text from this PDF. Please upload a text-based PDF (not a scanned image).");
            }

            text = text.trim();
            if (text.length() > MAX_CHARS) {
                return text.substring(0, MAX_CHARS);
            }
            return text;
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Could not read PDF resume: " + e.getMessage());
        }
    }
}