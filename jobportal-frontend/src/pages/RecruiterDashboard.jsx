import { useEffect, useState } from "react";
import api from "../services/api";

function RecruiterDashboard() {
    const [jobCount, setJobCount] = useState(0);
    const [appCount, setAppCount] = useState(0);
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [resumes, setResumes] = useState([]);
    const [rankResult, setRankResult] = useState(null);
    const [rankLoading, setRankLoading] = useState(false);

    // Form state for posting a new job
    const [title, setTitle] = useState("");
    const [companyName, setCompanyName] = useState("");
    const [location, setLocation] = useState("");
    const [salary, setSalary] = useState("");
    const [description, setDescription] = useState("");
    const [posting, setPosting] = useState(false);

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

    const handlePostJob = async (e) => {
        e.preventDefault();
        if (posting) return;
        try {
            setPosting(true);
            await api.post("/jobs", {
                title,
                companyName,
                location,
                salary: Number(salary),
                description,
            });
            alert("Job posted successfully!");
            setTitle("");
            setCompanyName("");
            setLocation("");
            setSalary("");
            setDescription("");
            fetchDashboardData();
        } catch (error) {
            console.error("Error posting job:", error);
            alert("Failed to post job.");
        } finally {
            setPosting(false);
        }
    };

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

    const handleStatusUpdate = async (appId, newStatus) => {
        try {
            await api.put(`/recruiter/applications/${appId}/status?status=${newStatus}`);
            alert(`Application marked as ${newStatus}!`);
            fetchDashboardData();
        } catch (error) {
            console.error("Error updating status:", error);
            alert("Could not update status.");
        }
    };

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

const handleRankCandidates = async (jobId) => {
    try {
        setRankLoading(true);
        setRankResult(null);
        const response = await api.get(`/ai/rank-candidates/${jobId}`);
        setRankResult(response.data);
    } catch (error) {
        console.error("AI Rank error:", error);
        alert("Could not rank candidates.");
    } finally {
        setRankLoading(false);
    }
};

    const getStatusBadge = (status) => {
        const current = (status || "APPLIED").toUpperCase();
        if (current === "SHORTLISTED") return "badge badge-shortlisted";
        if (current === "REJECTED") return "badge badge-rejected";
        return "badge badge-applied";
    };

    return (
        <div className="container">
            {/* Header */}
            <div style={{ marginBottom: "24px" }}>
                <h1>Recruiter Dashboard</h1>
                <p style={{ color: "#64748b" }}>
                    Post new openings, review candidate applications, and inspect resumes.
                </p>
            </div>

            {/* Stats Row */}
            <div className="jobs-grid" style={{ marginBottom: "32px" }}>
                <div className="card">
                    <p style={{ color: "#64748b", fontSize: "14px", fontWeight: "600" }}>TOTAL JOBS</p>
                    <p style={{ fontSize: "32px", fontWeight: "700", color: "#2563eb", margin: "4px 0 0" }}>
                        {jobCount}
                    </p>
                </div>
                <div className="card">
                    <p style={{ color: "#64748b", fontSize: "14px", fontWeight: "600" }}>TOTAL APPLICATIONS</p>
                    <p style={{ fontSize: "32px", fontWeight: "700", color: "#10b981", margin: "4px 0 0" }}>
                        {appCount}
                    </p>
                </div>
                <div className="card">
                    <p style={{ color: "#64748b", fontSize: "14px", fontWeight: "600" }}>UPLOADED RESUMES</p>
                    <p style={{ fontSize: "32px", fontWeight: "700", color: "#0f172a", margin: "4px 0 0" }}>
                        {resumes.length}
                    </p>
                </div>
            </div>

            {/* SECTION 1: POST A NEW JOB */}
            <div className="card" style={{ marginBottom: "32px" }}>
                <h2 style={{ marginTop: 0, marginBottom: "16px" }}>Post a New Job</h2>
                <form onSubmit={handlePostJob}>
                    <div className="jobs-grid" style={{ marginTop: 0, marginBottom: "16px" }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label>Job Title</label>
                            <input
                                type="text"
                                placeholder="e.g. Java Spring Boot Developer"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label>Company Name</label>
                            <input
                                type="text"
                                placeholder="e.g. Tech Solutions Pvt. Ltd."
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label>Location</label>
                            <input
                                type="text"
                                placeholder="e.g. Pune"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label>Salary (Annual in ₹)</label>
                            <input
                                type="number"
                                min="0"
                                placeholder="e.g. 600000"
                                value={salary}
                                onChange={(e) => setSalary(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Job Description</label>
                        <textarea
                            placeholder="Key skills, experience, and responsibilities..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows="3"
                            required
                        />
                    </div>

                    <button type="submit" disabled={posting}>
                        {posting ? "Posting..." : "Post Job"}
                    </button>
                </form>
            </div>

            {/* SECTION 2: POSTED JOBS */}
            <div style={{ marginBottom: "36px" }}>
                <h2>Posted Jobs ({jobs.length})</h2>
                {jobs.length === 0 ? (
                    <div className="card"><p>No jobs posted yet.</p></div>
                ) : (
                    <div className="jobs-grid">
                        {jobs.map((job) => (
                            <div
                                key={job.id}
                                className="card"
                                style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}
                            >
                                <div>
                                    <h3>{job.title}</h3>
                                    <p style={{ fontWeight: "600", color: "#2563eb", marginBottom: "8px" }}>
                                        {job.companyName || job.company}
                                    </p>
                                    <p style={{ fontSize: "14px", color: "#475569" }}>
                                        <strong>Location:</strong> {job.location}
                                    </p>
                                    <p style={{ fontSize: "14px", color: "#475569", marginBottom: "10px" }}>
                                        <strong>Salary:</strong> {job.salary}
                                    </p>
                                    <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "16px" }}>
                                        {job.description}
                                    </p>
                                </div>
                                <div>
                                    <button
                                        onClick={() => handleRankCandidates(job.id)}
                                        className="btn-success btn-full"
                                        style={{ marginBottom: "8px" }}
                                    >
                                        🏆 AI Rank Applicants
                                    </button>
                                    <button
                                        onClick={() => handleDeleteJob(job.id)}
                                        className="btn-danger btn-full"
                                    >
                                        Delete Job
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            {(rankLoading || rankResult) && (
                <div className="card" style={{ marginBottom: "32px", borderLeft: "4px solid #10b981" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <h2 style={{ margin: 0 }}>
                            🏆 AI Candidate Ranking {rankResult ? `— ${rankResult.jobTitle}` : ""}
                        </h2>
                        {rankResult && (
                            <button className="btn-secondary" onClick={() => setRankResult(null)}>
                                Close
                            </button>
                        )}
                    </div>
                    {rankLoading ? (
                        <p style={{ marginTop: "12px", color: "#64748b" }}>
                            Reading applicant resumes and ranking candidates...
                        </p>
                    ) : (
                        <pre
                            style={{
                                whiteSpace: "pre-wrap",
                                fontFamily: "inherit",
                                marginTop: "14px",
                                fontSize: "14px",
                                color: "#1e293b",
                            }}
                        >
                            {rankResult.ranking}
                        </pre>
                    )}
                </div>
            )}

            {/* SECTION 3: ALL APPLICATIONS */}
            <div style={{ marginBottom: "36px" }}>
                <h2>All Applications ({applications.length})</h2>
                {applications.length === 0 ? (
                    <div className="card"><p>No applications received yet.</p></div>
                ) : (
                    <div className="jobs-grid">
                        {applications.map((app) => (
                            <div key={app.id} className="card">
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        marginBottom: "10px",
                                    }}
                                >
                                    <h3 style={{ margin: 0 }}>{app.jobTitle}</h3>
                                    <span className={getStatusBadge(app.status)}>
                                        {app.status || "APPLIED"}
                                    </span>
                                </div>
                                <p style={{ fontSize: "14px", color: "#475569" }}>
                                    <strong>Applicant:</strong> {app.applicantEmail}
                                </p>
                                <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "16px" }}>
                                    <strong>Company:</strong> {app.companyName}
                                </p>
                                <div style={{ display: "flex", gap: "8px" }}>
                                    <button
                                        onClick={() => handleStatusUpdate(app.id, "SHORTLISTED")}
                                        className="btn-success"
                                        style={{ flex: 1 }}
                                    >
                                        Shortlist
                                    </button>
                                    <button
                                        onClick={() => handleStatusUpdate(app.id, "REJECTED")}
                                        className="btn-danger"
                                        style={{ flex: 1 }}
                                    >
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* SECTION 4: ALL UPLOADED RESUMES */}
            <div>
                <h2>Uploaded Resumes ({resumes.length})</h2>
                {resumes.length === 0 ? (
                    <div className="card"><p>No resumes uploaded yet.</p></div>
                ) : (
                    <div className="jobs-grid">
                        {resumes.map((res) => (
                            <div key={res.id} className="card">
                                <p style={{ fontSize: "13px", color: "#64748b" }}>Resume #{res.id}</p>
                                <p style={{ fontWeight: "600", marginBottom: "14px", wordBreak: "break-word" }}>
                                    {res.fileName}
                                </p>
                                <button
                                    onClick={() => handleViewResume(res.id)}
                                    className="btn-full"
                                >
                                    View Resume (PDF)
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default RecruiterDashboard;