package jobportal.controller;

import jobportal.entity.Job;
import jobportal.repository.JobRepository;
import jobportal.service.AiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import jobportal.entity.Resume;
import jobportal.repository.ResumeRepository;
import jobportal.service.PdfService;
import org.springframework.security.core.Authentication;

import jobportal.entity.Application;
import jobportal.repository.ApplicationRepository;

import java.util.*;

@RestController
@RequestMapping("/ai")
public class AiController {

    @Autowired
    private AiService aiService;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private PdfService pdfService;

    @Autowired
    private ApplicationRepository applicationRepository;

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

    // #1: AI RESUME MATCH SCORE & ATS ANALYZER
    @GetMapping("/resume-match/{jobId}")
    public Map getResumeMatch(@PathVariable Long jobId, Authentication authentication) {
        String email = authentication.getName();

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        Resume userResume = null;
        for (Resume r : resumeRepository.findAll()) {
            if (email.equals(r.getUserEmail())) {
                userResume = r;
                break;
            }
        }
        if (userResume == null) {
            throw new RuntimeException("Please upload your resume first.");
        }

        String resumeText = pdfService.extractTextFromPdf(userResume.getFilePath());

        String prompt = "You are an expert ATS (Applicant Tracking System) and technical recruiter.\n"
                + "Compare this candidate's resume against the job description.\n\n"
                + "Job Title: " + job.getTitle() + "\n"
                + "Company: " + job.getCompanyName() + "\n"
                + "Job Description: " + job.getDescription() + "\n\n"
                + "Candidate Resume:\n" + resumeText + "\n\n"
                + "Provide a clear, concise response with:\n"
                + "1. Match Score (e.g., 82%)\n"
                + "2. Matching Skills\n"
                + "3. Missing Skills\n"
                + "4. 3 Quick Tips to improve the resume for this role.";

        String analysis = aiService.askGemini(prompt);

        Map result = new HashMap();
        result.put("jobTitle", job.getTitle());
        result.put("analysis", analysis);
        return result;
    }

    // #4: AI SMART JOB RECOMMENDATIONS
    @GetMapping("/recommendations")
    public List getRecommendedJobs(Authentication authentication) {
        String email = authentication.getName();

        Resume userResume = null;
        for (Resume r : resumeRepository.findAll()) {
            if (email.equals(r.getUserEmail())) {
                userResume = r;
                break;
            }
        }
        if (userResume == null) {
            throw new RuntimeException("Please upload your resume first.");
        }

        List allJobs = jobRepository.findAll();
        if (allJobs.isEmpty()) {
            return new ArrayList();
        }

        String resumeText = pdfService.extractTextFromPdf(userResume.getFilePath());

        StringBuilder jobListText = new StringBuilder();
        for (Object obj : allJobs) {
            Job j = (Job) obj;
            jobListText.append("ID:").append(j.getId())
                    .append(" | Title:").append(j.getTitle())
                    .append(" | Company:").append(j.getCompanyName())
                    .append(" | Location:").append(j.getLocation())
                    .append(" | Desc:").append(j.getDescription())
                    .append("\n");
        }

        String prompt = "Based on this candidate's resume, pick the top 3 best-matching jobs from the list.\n\n"
                + "Candidate Resume:\n" + resumeText + "\n\n"
                + "Available Jobs:\n" + jobListText
                + "\nReturn ONLY the matching Job IDs separated by commas (example: 2,4,1). "
                + "If none match, return ONLY the word NONE. Do not add any explanation.";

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

        List recommended = new ArrayList();
        for (Object obj : allJobs) {
            Job j = (Job) obj;
            if (matchedIds.contains(j.getId())) {
                recommended.add(j);
            }
        }
        return recommended;
    }
    // #6: AI CANDIDATE RANKING (RECRUITER)
    @GetMapping("/rank-candidates/{jobId}")
    public Map rankCandidates(@PathVariable Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        List allApps = applicationRepository.findAll();
        List allResumes = resumeRepository.findAll();

        StringBuilder candidatesInfo = new StringBuilder();
        int count = 0;

        for (Object obj : allApps) {
            Application app = (Application) obj;
            boolean sameTitle = job.getTitle() != null && job.getTitle().equalsIgnoreCase(app.getJobTitle());
            boolean sameCompany = job.getCompanyName() != null && job.getCompanyName().equalsIgnoreCase(app.getCompanyName());

            if (sameTitle && sameCompany) {
                count++;
                String email = app.getApplicantEmail();
                String resumeText = "No resume uploaded.";

                for (Object rObj : allResumes) {
                    Resume r = (Resume) rObj;
                    if (email != null && email.equalsIgnoreCase(r.getUserEmail())) {
                        try {
                            resumeText = pdfService.extractTextFromPdf(r.getFilePath());
                        } catch (Exception e) {
                            resumeText = "Resume file could not be read.";
                        }
                        break;
                    }
                }

                candidatesInfo.append("Candidate ").append(count)
                        .append(" (").append(email).append("):\n")
                        .append(resumeText)
                        .append("\n---\n");
            }
        }

        Map result = new HashMap();
        result.put("jobTitle", job.getTitle());

        if (count == 0) {
            result.put("ranking", "No candidates have applied to this job yet.");
            return result;
        }

        String prompt = "You are a senior technical recruiter. Rank these applicants from best fit to weakest fit "
                + "for the job below.\n\n"
                + "Job Title: " + job.getTitle() + "\n"
                + "Company: " + job.getCompanyName() + "\n"
                + "Description: " + job.getDescription() + "\n\n"
                + "Applicants:\n" + candidatesInfo
                + "\nFormat clearly as a numbered ranking (#1, #2, etc.) with each candidate's email, "
                + "estimated Match Score (%), and a 1-sentence reason.";

        result.put("ranking", aiService.askGemini(prompt));
        return result;
    }

    // #11: AI SPAM / FAKE JOB DETECTOR (ADMIN)
    @GetMapping("/spam-check")
    public Map detectSpamJobs() {
        List allJobs = jobRepository.findAll();
        Map result = new HashMap();

        if (allJobs.isEmpty()) {
            result.put("report", "No jobs posted on the platform to scan.");
            return result;
        }

        StringBuilder jobsText = new StringBuilder();
        for (Object obj : allJobs) {
            Job j = (Job) obj;
            jobsText.append("ID:").append(j.getId())
                    .append(" | Title:").append(j.getTitle())
                    .append(" | Company:").append(j.getCompanyName())
                    .append(" | Location:").append(j.getLocation())
                    .append(" | Salary:").append(j.getSalary())
                    .append(" | Desc:").append(j.getDescription())
                    .append("\n");
        }

        String prompt = "You are an AI Trust & Safety moderator for a job portal. "
                + "Scan the following job postings for spam, fake jobs, scam patterns, gibberish, "
                + "or unrealistic salaries.\n\n"
                + "Jobs:\n" + jobsText
                + "\nList any suspicious jobs with their Job ID, Title, Risk Level (HIGH/MEDIUM), and reason. "
                + "If all jobs look legitimate, clearly state that all jobs passed the safety check.";

        result.put("report", aiService.askGemini(prompt));
        return result;
    }
}