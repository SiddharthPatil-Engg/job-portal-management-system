package jobportal.controller;

import jobportal.entity.Job;
import jobportal.repository.JobRepository;
import jobportal.service.AiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/ai")
public class AiController {

    @Autowired
    private AiService aiService;

    @Autowired
    private JobRepository jobRepository;

    // #3: AI INTERVIEW PREP GENERATOR
    @GetMapping("/interview-prep/{jobId}")
    public Map getInterviewPrep(@PathVariable Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        String prompt = "You are a senior technical interviewer. Generate 5 tailored interview questions "
                + "(3 technical, 2 HR) with brief, strong sample answers for this role:\n"
                + "Job Title: " + job.getTitle() + "\n"
                + "Company: " + job.getCompanyName() + "\n"
                + "Description: " + job.getDescription() + "\n"
                + "Format clearly as numbered Q&A.";

        String answer = aiService.askGemini(prompt);

        Map result = new HashMap();
        result.put("jobTitle", job.getTitle());
        result.put("prep", answer);
        return result;
    }

    // #10: NATURAL LANGUAGE JOB SEARCH
    @PostMapping("/search")
    public List naturalLanguageSearch(@RequestBody Map body) {
        String query = (String) body.get("query");
        List allJobs = jobRepository.findAll();

        if (query == null || query.trim().isEmpty() || allJobs.isEmpty()) {
            return allJobs;
        }

        StringBuilder jobListText = new StringBuilder();
        for (Object obj : allJobs) {
            Job j = (Job) obj;
            jobListText.append("ID:").append(j.getId())
                    .append(" | Title:").append(j.getTitle())
                    .append(" | Company:").append(j.getCompanyName())
                    .append(" | Location:").append(j.getLocation())
                    .append(" | Salary:").append(j.getSalary())
                    .append(" | Desc:").append(j.getDescription())
                    .append("\n");
        }

        String prompt = "User search query: \"" + query + "\"\n\n"
                + "Available jobs:\n" + jobListText
                + "\nReturn ONLY the matching Job IDs separated by commas (example: 1,3,5). "
                + "If no jobs match, return ONLY the word NONE. Do not add any explanation.";

        String aiResponse = aiService.askGemini(prompt).trim();

        if (aiResponse.equalsIgnoreCase("NONE") || aiResponse.isEmpty()) {
            return new ArrayList();
        }

        Set matchedIds = new HashSet();
        for (String part : aiResponse.replaceAll("[^0-9,]", "").split(",")) {
            if (!part.isEmpty()) {
                matchedIds.add(Long.parseLong(part));
            }
        }

        List matchedJobs = new ArrayList();
        for (Object obj : allJobs) {
            Job j = (Job) obj;
            if (matchedIds.contains(j.getId())) {
                matchedJobs.add(j);
            }
        }
        return matchedJobs;
    }
}