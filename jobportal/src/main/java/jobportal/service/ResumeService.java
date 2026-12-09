package jobportal.service;

import jobportal.entity.Resume;
import jobportal.repository.ResumeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import java.io.File;
import java.io.IOException;

@Service
public class ResumeService {

    @Value("${file.upload-dir}")
    private String uploadDir;

    @Autowired
    private ResumeRepository resumeRepository;

    public Resume uploadResume(MultipartFile file) throws IOException {

        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        Path uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(uploadPath);

        String uniqueFileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path targetLocation = uploadPath.resolve(uniqueFileName);
        file.transferTo(targetLocation.toFile());

        String filePath = targetLocation.toString();

        Resume resume = resumeRepository.findByUserEmail(email).orElse(new Resume());
        resume.setUserEmail(email);
        resume.setFileName(file.getOriginalFilename());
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