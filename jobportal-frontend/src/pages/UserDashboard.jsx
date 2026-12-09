import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function UserDashboard() {
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [resume, setResume] = useState(null);
    const [file, setFile] = useState(null);
    const [keyword, setKeyword] = useState("");
    const [loading, setLoading] = useState(true);
    const [applyingJobId, setApplyingJobId] = useState(null);
    const [aiPrep, setAiPrep] = useState(null);
    const [aiLoading, setAiLoading] = useState(false);
    const [matchResult, setMatchResult] = useState(null);
    const [matchLoading, setMatchLoading] = useState(false);
    const [recommendedJobs, setRecommendedJobs] = useState([]);
    const [recLoading, setRecLoading] = useState(false);
    const navigate = useNavigate();

    const fetchJobs = async () => {
        try {
            setLoading(true);
            const response = await api.get("/jobs");
            setJobs(response.data);
        } catch (error) {
            console.error("Error fetching jobs:", error);
            alert("Could not load jobs.");
        } finally {
            setLoading(false);
        }
    };

    const fetchApplications = async () => {
        try {
            const response = await api.get("/applications");
            setApplications(response.data);
        } catch (error) {
            console.error("Error fetching applications:", error);
        }
    };

    const fetchResume = async () => {
        try {
            const response = await api.get("/resume");
            setResume(response.data);
        } catch (error) {
            setResume(null);
        }
    };

    useEffect(() => {
        fetchJobs();
        fetchApplications();
        fetchResume();
    }, []);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!keyword.trim()) {
            fetchJobs();
            return;
        }
        try {
            setLoading(true);
            const response = await api.post("/ai/search", { query: keyword });
            setJobs(response.data);
        } catch (error) {
            console.error("AI Search error:", error);
            alert("AI Search failed.");
        } finally {
            setLoading(false);
        }
    };

    const handleInterviewPrep = async (jobId) => {
        try {
            setAiLoading(true);
            setAiPrep(null);
            const response = await api.get(`/ai/interview-prep/${jobId}`);
            setAiPrep(response.data);
        }  catch (error) {
              console.error("AI Prep error:", error.response?.data || error);
              alert(error.response?.data?.message || "Could not generate interview prep.");
          } finally {
            setAiLoading(false);
        }
    };

const handleResumeMatch = async (jobId) => {
    try {
        setMatchLoading(true);
        setMatchResult(null);
        const response = await api.get(`/ai/resume-match/${jobId}`);
        setMatchResult(response.data);
    } catch (error) {
        console.error("AI Match error:", error);
        alert("Could not analyze resume match. Make sure you have uploaded a PDF resume.");
    } finally {
        setMatchLoading(false);
    }
};

const handleGetRecommendations = async () => {
    try {
        setRecLoading(true);
        const response = await api.get("/ai/recommendations");
        setRecommendedJobs(response.data);
        if (response.data.length === 0) {
            alert("No strong job matches found for your resume right now.");
        }
    } catch (error) {
        console.error("AI Recommendations error:", error.response?.data || error);
        alert(error.response?.data?.message || "Could not fetch recommendations.");
    } finally {
        setRecLoading(false);
    }
};

    const handleApply = async (jobId) => {
        if (applyingJobId === jobId) return;
        try {
            setApplyingJobId(jobId);
            await api.post(`/applications/apply/${jobId}`);
            alert("Applied successfully!");
            fetchApplications();
        } catch (error) {
            console.error("Apply error:", error);
            alert(error.response?.data?.message || error.response?.data || "Could not apply for this job.");
        } finally {
            setApplyingJobId(null);
        }
    };

    const handleDeleteApplication = async (appId) => {
        try {
            await api.delete(`/applications/${appId}`);
            alert("Application withdrawn!");
            fetchApplications();
        } catch (error) {
            console.error("Delete application error:", error);
            alert("Could not withdraw application.");
        }
    };

    const handleResumeUpload = async (e) => {
        e.preventDefault();
        if (!file) {
            alert("Please select a PDF file first.");
            return;
        }

        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await api.post("/resume/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setResume(response.data);
            alert("Resume uploaded successfully!");
        } catch (error) {
            console.error("Resume upload error:", error);
            alert("Resume upload failed.");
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
                <h1>Candidate Dashboard</h1>
                <p style={{ color: "#64748b" }}>
                    Manage your resume, explore open roles, and track your applications.
                </p>
            </div>

            {/* SECTION 1: RESUME CARD */}
            <div className="card" style={{ marginBottom: "28px" }}>
                <h2 style={{ marginTop: 0 }}>My Resume</h2>
                {resume && resume.fileName ? (
                    <p style={{ marginBottom: "14px", color: "#15803d", fontWeight: "500" }}>
                        Uploaded: <strong>{resume.fileName}</strong>
                    </p>
                ) : (
                    <p style={{ marginBottom: "14px", color: "#64748b" }}>
                        No resume uploaded yet. Upload a PDF to stand out to recruiters.
                    </p>
                )}

                <form
                    onSubmit={handleResumeUpload}
                    style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}
                >
                    <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => setFile(e.target.files[0])}
                        style={{ maxWidth: "300px" }}
                    />
                    <button type="submit">Upload Resume</button>
                </form>
                <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid #e2e8f0" }}>
                    <button
                        type="button"
                        onClick={handleGetRecommendations}
                        disabled={recLoading}
                        className="btn-success"
                    >
                        {recLoading ? "Analyzing Resume..." : "✨ Get AI Job Recommendations"}
                    </button>

                    {recommendedJobs.length > 0 && (
                        <div style={{ marginTop: "18px" }}>
                            <h3 style={{ marginBottom: "10px", color: "#0f172a" }}>
                                ✨ Recommended For You ({recommendedJobs.length})
                            </h3>
                            <div className="jobs-grid" style={{ marginTop: "8px" }}>
                                {recommendedJobs.map((job) => (
                                    <div
                                        key={job.id}
                                        className="card"
                                        style={{ borderLeft: "4px solid #10b981", backgroundColor: "#f8fafc" }}
                                    >
                                        <h4 style={{ margin: "0 0 4px" }}>{job.title}</h4>
                                        <p style={{ fontWeight: "600", color: "#2563eb", fontSize: "14px", marginBottom: "6px" }}>
                                            {job.companyName || job.company}
                                        </p>
                                        <p style={{ fontSize: "13px", color: "#475569", marginBottom: "10px" }}>
                                            {job.location} • {job.salary}
                                        </p>
                                        <button
                                            onClick={() => handleApply(job.id)}
                                            className="btn-full"
                                        >
                                            Apply Now
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* SECTION 2: AVAILABLE JOBS */}
            <div style={{ marginBottom: "36px" }}>
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "12px",
                        marginBottom: "16px",
                    }}
                >
                    <h2 style={{ margin: 0 }}>Available Jobs ({jobs.length})</h2>

                    <form onSubmit={handleSearch} style={{ display: "flex", gap: "8px" }}>
                        <input
                            type="text"
                            placeholder='Try: "Java jobs in Pune above 500000"'
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            style={{ width: "260px" }}
                        />
                        <button type="submit">Search</button>
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => {
                                setKeyword("");
                                fetchJobs();
                            }}
                        >
                            Reset
                        </button>
                    </form>
                </div>

                {loading ? (
                    <p>Loading jobs...</p>
                ) : jobs.length === 0 ? (
                    <div className="card">
                        <p>No jobs found matching your search.</p>
                    </div>
                ) : (
                    <div className="jobs-grid">
                        {jobs.map((job) => {
                            const hasApplied = applications.some(
                                (app) =>
                                    app.jobTitle === job.title &&
                                    app.companyName === (job.companyName || job.company)
                            );

                            return (
                                <div
                                    key={job.id}
                                    className="card"
                                    style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}
                                >
                                    <div>
                                        <h3 style={{ color: "#1e293b" }}>{job.title}</h3>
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
                                        {hasApplied ? (
                                            <button disabled className="btn-full">
                                                Applied ✓
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => handleApply(job.id)}
                                                disabled={applyingJobId === job.id}
                                                className="btn-full"
                                            >
                                                {applyingJobId === job.id ? "Applying..." : "Apply Now"}
                                            </button>
                                        )}

                                        <button
                                            onClick={() => handleInterviewPrep(job.id)}
                                            className="btn-secondary btn-full"
                                            style={{ marginTop: "8px" }}
                                        >
                                            ✨ AI Interview Prep
                                        </button>
                                        <button
                                            onClick={() => handleResumeMatch(job.id)}
                                            className="btn-secondary btn-full"
                                            style={{ marginTop: "8px" }}
                                        >
                                            🎯 AI Resume Match
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* AI INTERVIEW PREP OUTPUT */}
            {(aiLoading || aiPrep) && (
                <div className="card" style={{ marginBottom: "32px", borderLeft: "4px solid #2563eb" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <h2 style={{ margin: 0 }}>
                            ✨ AI Interview Prep {aiPrep ? `— ${aiPrep.jobTitle}` : ""}
                        </h2>
                        {aiPrep && (
                            <button className="btn-secondary" onClick={() => setAiPrep(null)}>
                                Close
                            </button>
                        )}
                    </div>
                    {aiLoading ? (
                        <p style={{ marginTop: "12px", color: "#64748b" }}>Generating tailored questions...</p>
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
                            {aiPrep.prep}
                        </pre>
                    )}
                </div>
            )}
        {/* AI RESUME MATCH OUTPUT */}
        {(matchLoading || matchResult) && (
            <div className="card" style={{ marginBottom: "32px", borderLeft: "4px solid #10b981" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h2 style={{ margin: 0 }}>
                        🎯 AI Resume Match {matchResult ? `— ${matchResult.jobTitle}` : ""}
                    </h2>
                    {matchResult && (
                        <button className="btn-secondary" onClick={() => setMatchResult(null)}>
                            Close
                        </button>
                    )}
                </div>
                {matchLoading ? (
                    <p style={{ marginTop: "12px", color: "#64748b" }}>
                        Reading your PDF resume and calculating ATS match score...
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
                        {matchResult.analysis}
                    </pre>
                )}
            </div>
        )}

            {/* SECTION 3: MY APPLICATIONS */}
            <div>
                <h2>My Applications ({applications.length})</h2>
                {applications.length === 0 ? (
                    <div className="card">
                        <p>You haven't applied to any jobs yet.</p>
                    </div>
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
                                <p style={{ fontWeight: "500", color: "#475569", marginBottom: "14px" }}>
                                    {app.companyName}
                                </p>
                                <button
                                    onClick={() => handleDeleteApplication(app.id)}
                                    className="btn-danger"
                                >
                                    Withdraw Application
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default UserDashboard;