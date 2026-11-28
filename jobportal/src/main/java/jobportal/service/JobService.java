package jobportal.service;

import jobportal.entity.Job;
import jobportal.repository.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.time.LocalDateTime;

@Service
public class JobService {

    @Autowired
    private JobRepository jobRepository;

    // ADD JOB
    public Job addJob(Job job) {

        job.setCreatedAt(
                LocalDateTime.now()
        );

        return jobRepository.save(job);
    }

    // GET ALL JOBS
    public List<Job> getAllJobs() {

        return jobRepository.findAll();
    }

    // GET SINGLE JOB
    public Job getJobById(Long id) {

        return jobRepository.findById(id)
                .orElse(null);
    }

    // DELETE JOB
    public String deleteJob(Long id) {

        jobRepository.deleteById(id);

        return "JOB DELETED";
    }

    public Job updateJob(Long id, Job updatedJob) {

        Job existingJob =
                jobRepository.findById(id)
                        .orElse(null);

        if(existingJob == null) {
            return null;
        }

        existingJob.setTitle(updatedJob.getTitle());

        existingJob.setDescription(
                updatedJob.getDescription()
        );

        existingJob.setSalary(
                updatedJob.getSalary()
        );

        existingJob.setLocation(
                updatedJob.getLocation()
        );

        existingJob.setCompanyName(
                updatedJob.getCompanyName()
        );

        return jobRepository.save(existingJob);
    }
    public List<Job> searchJobs(String keyword) {

        return jobRepository
                .findByTitleContaining(keyword);
    }
}