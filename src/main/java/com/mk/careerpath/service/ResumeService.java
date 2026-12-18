package com.mk.careerpath.service;

import com.itextpdf.text.*;
import com.itextpdf.text.pdf.*;
import com.itextpdf.text.pdf.draw.LineSeparator;
import com.itextpdf.text.pdf.parser.PdfTextExtractor;
import com.mk.careerpath.entity.Student;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;

@Service
public class ResumeService {

    public byte[] generateResume(Student student, String roleFormat) throws DocumentException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document doc = new Document(PageSize.A4, 40, 40, 40, 40);
        PdfWriter.getInstance(doc, out);
        doc.open();

        Font nameFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 24, BaseColor.BLACK);
        Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, BaseColor.DARK_GRAY);
        Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 11, BaseColor.BLACK);

        // Name and Contact
        Paragraph name = new Paragraph(student.getUser().getFullName(), nameFont);
        name.setAlignment(Element.ALIGN_CENTER);
        doc.add(name);

        String contact = student.getUser().getEmail();
        if (student.getCity() != null) contact += " | " + student.getCity();
        Paragraph contactInfo = new Paragraph(contact, bodyFont);
        contactInfo.setAlignment(Element.ALIGN_CENTER);
        contactInfo.setSpacingAfter(20);
        doc.add(contactInfo);

        // Role-based objective
        addSectionHeading(doc, "Professional Summary", sectionFont);
        String objective = "Dedicated and motivated student aspiring to build a career in " + 
                           (roleFormat != null ? roleFormat : student.getCareerGoal() != null ? student.getCareerGoal() : "their field") + 
                           ", leveraging a strong academic background and eager to contribute to innovative projects.";
        doc.add(new Paragraph(objective, bodyFont));

        // Education
        addSectionHeading(doc, "Education", sectionFont);
        if (student.getDegreePercentage() != null) {
            doc.add(new Paragraph("• Degree: " + student.getDegreePercentage() + "%", bodyFont));
        }
        if (student.getDiplomaPercentage() != null) {
            doc.add(new Paragraph("• Diploma: " + student.getDiplomaPercentage() + "%", bodyFont));
        }
        if (student.getSchool() != null || student.getCurrentClass() != null) {
            doc.add(new Paragraph("• " + student.getSchool() + " (" + student.getCurrentClass() + ")", bodyFont));
        }
        if (student.getOverallPercentage() != null) {
            doc.add(new Paragraph("• Overall Score: " + student.getOverallPercentage() + "%", bodyFont));
        }

        // Skills
        if (student.getSkills() != null && !student.getSkills().isBlank()) {
            addSectionHeading(doc, "Technical Skills", sectionFont);
            doc.add(new Paragraph(student.getSkills(), bodyFont));
        }

        if (student.getSoftSkills() != null && !student.getSoftSkills().isBlank()) {
            addSectionHeading(doc, "Soft Skills", sectionFont);
            doc.add(new Paragraph(student.getSoftSkills(), bodyFont));
        }

        // Projects
        if (student.getProjects() != null && !student.getProjects().isBlank()) {
            addSectionHeading(doc, "Projects", sectionFont);
            doc.add(new Paragraph(student.getProjects(), bodyFont));
        }

        // Certifications
        if (student.getCertifications() != null && !student.getCertifications().isBlank()) {
            addSectionHeading(doc, "Certifications", sectionFont);
            doc.add(new Paragraph(student.getCertifications(), bodyFont));
        }

        doc.close();
        return out.toByteArray();
    }

    private void addSectionHeading(Document doc, String title, Font font) throws DocumentException {
        doc.add(Chunk.NEWLINE);
        Paragraph p = new Paragraph(title, font);
        p.setSpacingAfter(5);
        doc.add(p);
        // Add a line
        LineSeparator ls = new LineSeparator();
        ls.setLineColor(BaseColor.LIGHT_GRAY);
        doc.add(new Chunk(ls));
        doc.add(Chunk.NEWLINE);
    }

    public String extractTextFromPDF(MultipartFile file) throws Exception {
        StringBuilder text = new StringBuilder();
        PdfReader reader = new PdfReader(file.getInputStream());
        for (int i = 1; i <= reader.getNumberOfPages(); i++) {
            text.append(PdfTextExtractor.getTextFromPage(reader, i));
        }
        reader.close();
        return text.toString();
    }
}
