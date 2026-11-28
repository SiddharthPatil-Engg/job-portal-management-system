import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function RecruiterDashboard() {
    const [jobCount, setJobCount] = useState(0);
    const [appCount, setAppCount] = useState(0);
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [resumes, setResumes] = useState([]);

    // Form state for posting a new job
    const [title, setTitle] = useState("");
    const [company, setCompany] = useState("");
    const [location, setLocation] = useState("");
    const [salary, setSalary] = useState("");
    const [description, setDescription] = useState("");

    const navigate = useNavigate();

    // Load all recruiter dashboard data
    const fetchDashboardData = async () => {
        try {
            const [jobsRes, jobCountRes, appCountRes, appsRes, resumesRes] = await Promise.all([
                api.get("/jobs"),
                api.get("/recruiter/jobs/count"),
                api.get("/recruiter/applications/count"),
                api.get("/recruiter/applications"),
                api.get("/recruiter/resumes"),
            ]);

            setJobs(jobsRes.data);
            setJobCount(jobCountRes.data);
            setAppCount(appCountRes.data);
            setApplications(appsRes.data);
            setResumes(resumesRes.data);
        } catch (error) {
            console.error("Error loading recruiter dashboard:", error);
            alert("Could not load dashboard data.");
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    // Post a new job
    const handlePostJob = async (e) => {
        e.preventDefault();
        try {
            await api.post("/jobs", {
                title,
                company, // If your Job.java uses "companyName", change this key to companyName
                location,
                salary,
                description,
            });
            alert("Job posted successfully!");
            // Clear the form
            setTitle("");
            setCompany("");
            setLocation("");
            setSalary("");
            setDescription("");
            // Refresh dashboard
            fetchDashboardData();
        } catch (error) {
            console.error("Error posting job:", error);
            alert("Failed to post job.");
        }
    };

    // Delete a job
    const handleDeleteJob = async (jobId) => {
        try {
            await api.delete(`/jobs/${jobId}`);
            alert("Job deleted!");
            fetchDashboardData();
        } catch (error) {
            console.error("Error deleting job:", error);
            alert("Failed to delete job.");
        }
    };

// View / Download Resume PDF
const handleViewResume = async (resumeId) => {
    try {
        const response = await api.get(`/resume/download/${resumeId}`, {
            responseType: "blob",
        });
        const file = new Blob([response.data], { type: "application/pdf" });
        const fileURL = URL.createObjectURL(file);
        window.open(fileURL, "_blank");
    } catch (error) {
        console.error("Error viewing resume:", error);
        alert("Could not open resume.");
    }
};

// Update application status (SHORTLISTED / REJECTED)
const handleStatusUpdate = async (appId, newStatus) => {
    try {
        await api.put(`/recruiter/applications/${appId}/status?status=${newStatus}`);
        alert(`Application marked as ${newStatus}!`);
        fetchDashboardData(); // Refresh the list
    } catch (error) {
        console.error("Error updating status:", error);
        alert("Could not update status.");
    }
};

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        navigate("/login");
    };

    return (
        <div style={{ padding: "20px" }}>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h1>Recruiter Dashboard</h1>
                <button onClick={handleLogout}>Logout</button>
            </div>

            {/* Stats */}
            <div style={{ display: "flex", gap: "20px", margin: "15px 0" }}>
                <div style={{ border: "1px solid #ccc", padding: "15px", borderRadius: "8px" }}>
                    <h3>Total Jobs</h3>
                    <p style={{ fontSize: "24px", fontWeight: "bold" }}>{jobCount}</p>
                </div>
                <div style={{ border: "1px solid #ccc", padding: "15px", borderRadius: "8px" }}>
                    <h3>Total Applications</h3>
                    <p style={{ fontSize: "24px", fontWeight: "bold" }}>{appCount}</p>
                </div>
            </div>

            <hr />

            {/* SECTION 1: POST A NEW JOB */}
            <div style={{ marginBottom: "25px" }}>
                <h2>Post a New Job</h2>
                <form onSubmit={handlePostJob} style={{ display: "flex", flexDirection: "column", maxWidth: "400px", gap: "10px" }}>
                    <input
                        type="text"
                        placeholder="Job Title (e.g. Java Developer)"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />
                    <input
                        type="text"
                        placeholder="Company Name"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        required
                    />
                    <input
                        type="text"
                        placeholder="Location (e.g. Pune)"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        required
                    />
                    <input
                        type="text"
                        placeholder="Salary (e.g. 6 LPA)"
                        value={salary}
                        onChange={(e) => setSalary(e.target.value)}
                        required
                    />
                    <textarea
                        placeholder="Job Description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows="3"
                        required
                    />
                    <button type="submit">Post Job</button>
                </form>
            </div>

            <hr />

            {/* SECTION 2: MANAGE POSTED JOBS */}
            <div style={{ marginBottom: "25px" }}>
                <h2>Posted Jobs ({jobs.length})</h2>
                {jobs.length === 0 ? (
                    <p>No jobs posted yet.</p>
                ) : (
                    jobs.map((job) => (
                        <div key={job.id} style={{ border: "1px solid #ccc", borderRadius: "8px", padding: "12px", marginBottom: "10px" }}>
                            <h3>{job.title}</h3>
                            <p><strong>Company:</strong> {job.companyName || job.company} | <strong>Location:</strong> {job.location} | <strong>Salary:</strong> {job.salary}</p>
                            <p>{job.description}</p>
                            <button onClick={() => handleDeleteJob(job.id)}>Delete Job</button>
                        </div>
                    ))
                )}
            </div>

            <hr />

            {/* SECTION 3: ALL APPLICATIONS */}
            <div style={{ marginBottom: "25px" }}>
                <h2>All Applications ({applications.length})</h2>
                {applications.length === 0 ? (
                    <p>No applications received yet.</p>
                ) : (
                    applications.map((app) => (
                        <div key={app.id} style={{ border: "1px solid #aaa", borderRadius: "8px", padding: "12px", marginBottom: "10px" }}>
                            <p><strong>Application ID:</strong> {app.id}</p>
                            <p><strong>Applicant Email:</strong> {app.applicantEmail}</p>
                            <p><strong>Job Title:</strong> {app.jobTitle}</p>
                            <p><strong>Company:</strong> {app.companyName}</p>
                            <p><strong>Status:</strong> {app.status || "APPLIED"}</p>

                            <button
                                onClick={() => handleStatusUpdate(app.id, "SHORTLISTED")}
                                style={{ marginRight: "8px", backgroundColor: "#d4edda" }}
                            >
                                Shortlist
                            </button>
                            <button
                                onClick={() => handleStatusUpdate(app.id, "REJECTED")}
                                style={{ backgroundColor: "#f8d7da" }}
                            >
                                Reject
                            </button>
                        </div>
                    ))
                )}
            </div>

            <hr />

            {/* SECTION 4: ALL UPLOADED RESUMES */}
            <div>
                <h2>Uploaded Resumes ({resumes.length})</h2>
                {resumes.length === 0 ? (
                    <p>No resumes uploaded yet.</p>
                ) : (
                    resumes.map((res) => (
                        <div key={res.id} style={{ border: "1px solid #aaa", borderRadius: "8px", padding: "12px", marginBottom: "10px" }}>
                            <p><strong>Resume ID:</strong> {res.id}</p>
                            <p><strong>File Name:</strong> {res.fileName}</p>
                            <button onClick={() => handleViewResume(res.id)}>
                                View Resume
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default RecruiterDashboard;