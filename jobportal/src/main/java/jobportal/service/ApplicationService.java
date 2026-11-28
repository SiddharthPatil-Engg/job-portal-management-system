package jobportal.service;

import jobportal.entity.Application;
import jobportal.entity.Job;
import jobportal.repository.ApplicationRepository;
import jobportal.repository.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private EmailService emailService;

    // APPLY JOB
    public Application applyJob(Long jobId) {

        String email =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getName();

        Job job = jobRepository.findById(jobId)
                .orElse(null);

        if(job == null) {
            return null;
        }

        boolean alreadyApplied = applicationRepository
                .existsByApplicantEmailAndJobTitleAndCompanyName(
                        email,
                        job.getTitle(),
                        job.getCompanyName()
                );

        if (alreadyApplied) {
            throw new RuntimeException("You have already applied for this job!");
        }

        Application application =
                new Application();

        application.setApplicantEmail(email);

        application.setJobTitle(
                job.getTitle()
        );

        application.setCompanyName(
                job.getCompanyName()
        );

        Application savedApplication =
                applicationRepository.save(application);
        emailService.sendEmail(
                "recruiter@gmail.com",
                "New Job Application",
                "A new candidate applied for job: "
                        + job.getTitle()
        );
        return savedApplication;
    }

    // GET MY APPLICATIONS
    public List<Application> getMyApplications() {

        String email =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getName();

        return applicationRepository
                .findByApplicantEmail(email);
    }

    // DELETE APPLICATION
    public String deleteApplication(Long id) {

        applicationRepository.deleteById(id);

        return "APPLICATION DELETED";
    }
}