package jobportal.controller;

import jobportal.entity.Job;
import jobportal.service.JobService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/jobs")
public class JobController {

    @Autowired
    private JobService jobService;

    // ADD JOB
    @PostMapping
    public Job addJob(@RequestBody Job job) {

        return jobService.addJob(job);
    }

    // GET ALL JOBS
    @GetMapping
    public List<Job> getAllJobs() {

        return jobService.getAllJobs();
    }

    // GET JOB BY ID
    @GetMapping("/{id}")
    public Job getJobById(@PathVariable Long id) {

        return jobService.getJobById(id);
    }

    // DELETE JOB
    @DeleteMapping("/{id}")
    public String deleteJob(@PathVariable Long id) {

        return jobService.deleteJob(id);
    }

    @PutMapping("/{id}")
    public Job updateJob(
            @PathVariable Long id,
            @RequestBody Job job) {

        return jobService.updateJob(id, job);
    }

    @GetMapping("/search/{keyword}")
    public List<Job> searchJobs(
            @PathVariable String keyword) {

        return jobService.searchJobs(keyword);
    }
}