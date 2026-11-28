package jobportal.controller;

import jobportal.entity.Application;
import jobportal.entity.Resume;
import jobportal.repository.ApplicationRepository;
import jobportal.repository.JobRepository;
import jobportal.repository.ResumeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;


import java.util.List;

@RestController
@RequestMapping("/recruiter")
public class RecruiterController {

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private ResumeRepository resumeRepository;

    // TOTAL JOBS
    @GetMapping("/jobs/count")
    public long totalJobs() {

        return jobRepository.count();
    }

    // TOTAL APPLICATIONS
    @GetMapping("/applications/count")
    public long totalApplications() {

        return applicationRepository.count();
    }

    // VIEW ALL APPLICATIONS
    @GetMapping("/applications")
    public List<Application> allApplications() {

        return applicationRepository.findAll();
    }

    // VIEW ALL RESUMES
    @GetMapping("/resumes")
    public List<Resume> allResumes() {

        return resumeRepository.findAll();
    }

    // UPDATE APPLICATION STATUS
    @PutMapping("/applications/{id}/status")
    public Application updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        Application app = applicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        app.setStatus(status);
        return applicationRepository.save(app);
    }

   
}