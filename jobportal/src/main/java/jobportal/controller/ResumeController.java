package jobportal.controller;

import jobportal.entity.Resume;
import jobportal.service.ResumeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;

import java.net.MalformedURLException;
import java.nio.file.Path;
import java.nio.file.Paths;

import java.io.IOException;

@RestController
@RequestMapping("/resume")
public class ResumeController {

    @Autowired
    private ResumeService resumeService;

    // UPLOAD RESUME
    @PostMapping("/upload")
    public Resume uploadResume(
            @RequestParam("file")
            MultipartFile file)
            throws IOException {

        return resumeService
                .uploadResume(file);
    }

    // GET MY RESUME
    @GetMapping
    public Resume getMyResume() {

        return resumeService
                .getMyResume();
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> downloadResume(
            @PathVariable Long id)
            throws Exception {

        Resume resume =
                resumeService.getResumeById(id);

        Path path =
                Paths.get(resume.getFilePath());

        Resource resource =
                new UrlResource(path.toUri());

        return ResponseEntity.ok()

                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\""
                                + resume.getFileName()
                                + "\""
                )

                .body(resource);
    }
}