package jobportal.controller;

import jobportal.entity.Application;
import jobportal.service.ApplicationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/applications")
public class ApplicationController {

    @Autowired
    private ApplicationService applicationService;

    // APPLY JOB
    @PostMapping("/apply/{jobId}")
    public Application applyJob(
            @PathVariable Long jobId) {

        return applicationService
                .applyJob(jobId);
    }

    // GET MY APPLICATIONS
    @GetMapping
    public List<Application> getMyApplications() {

        return applicationService
                .getMyApplications();
    }

    // DELETE APPLICATION
    @DeleteMapping("/{id}")
    public String deleteApplication(
            @PathVariable Long id) {

        return applicationService
                .deleteApplication(id);
    }
}