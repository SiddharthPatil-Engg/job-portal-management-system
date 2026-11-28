package jobportal.service;

import jobportal.entity.Resume;
import jobportal.repository.ResumeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;

@Service
public class ResumeService {

    @Autowired
    private ResumeRepository resumeRepository;

    public Resume uploadResume(
            MultipartFile file)
            throws IOException {

        String email =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getName();

        String uploadDir =
                System.getProperty("user.dir")
                        + "/uploads/";

        File directory =
                new File(uploadDir);

        if(!directory.exists()) {
            directory.mkdir();
        }

        String fileName =
                file.getOriginalFilename()
                        .replace(" ", "_");

        String filePath =
                uploadDir +
                        System.currentTimeMillis()
                        + "_"
                        + fileName;

        file.transferTo(
                new File(filePath)
        );

        Resume resume =
                new Resume();

        resume.setUserEmail(email);

        resume.setFileName(fileName);

        resume.setFilePath(filePath);

        return resumeRepository.save(resume);
    }

    public Resume getMyResume() {

        String email =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getName();

        return resumeRepository
                .findByUserEmail(email)
                .orElse(null);
    }

    public Resume getResumeById(Long id) {

        return resumeRepository
                .findById(id)
                .orElse(null);
    }

}