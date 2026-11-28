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
    const navigate = useNavigate();

    // 1. Fetch all jobs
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

    // 2. Fetch my applications
    const fetchApplications = async () => {
        try {
            const response = await api.get("/applications");
            setApplications(response.data);
        } catch (error) {
            console.error("Error fetching applications:", error);
        }
    };

    // 3. Fetch my uploaded resume
    const fetchResume = async () => {
        try {
            const response = await api.get("/resume");
            setResume(response.data);
        } catch (error) {
            // No resume uploaded yet — that's completely fine
            setResume(null);
        }
    };

    useEffect(() => {
        fetchJobs();
        fetchApplications();
        fetchResume();
    }, []);

    // Search jobs
    const handleSearch = async (e) => {
        e.preventDefault();
        if (!keyword.trim()) {
            fetchJobs();
            return;
        }
        try {
            const response = await api.get(`/jobs/search/${keyword}`);
            setJobs(response.data);
        } catch (error) {
            console.error("Search error:", error);
        }
    };

    // Apply for a job
    const handleApply = async (jobId) => {
        try {
            await api.post(`/applications/apply/${jobId}`);
            alert("Applied successfully!");
            fetchApplications(); // Refresh the applications list
        } catch (error) {
            console.error("Apply error:", error);
            alert(error.response?.data?.message || error.response?.data || "Could not apply for this job.");
        }
    };

    // Withdraw / delete an application
    const handleDeleteApplication = async (appId) => {
        try {
            await api.delete(`/applications/${appId}`);
            alert("Application withdrawn!");
            fetchApplications(); // Refresh the list
        } catch (error) {
            console.error("Delete application error:", error);
            alert("Could not withdraw application.");
        }
    };

    // Upload resume (PDF)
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
                <h1>User Dashboard</h1>
                <button onClick={handleLogout}>Logout</button>
            </div>

            <hr />

            {/* SECTION 1: RESUME UPLOAD */}
            <div style={{ marginBottom: "25px" }}>
                <h2>My Resume</h2>
                {resume && resume.fileName ? (
                    <p><strong>Uploaded Resume:</strong> {resume.fileName}</p>
                ) : (
                    <p>No resume uploaded yet.</p>
                )}

                <form onSubmit={handleResumeUpload}>
                    <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => setFile(e.target.files[0])}
                    />
                    <button type="submit" style={{ marginLeft: "8px" }}>
                        Upload Resume
                    </button>
                </form>
            </div>

            <hr />

            {/* SECTION 2: AVAILABLE JOBS */}
            <div style={{ marginBottom: "25px" }}>
                <h2>Available Jobs</h2>

                <form onSubmit={handleSearch} style={{ marginBottom: "15px" }}>
                    <input
                        type="text"
                        placeholder="Search jobs..."
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                    />
                    <button type="submit" style={{ marginLeft: "8px" }}>Search</button>
                    <button
                        type="button"
                        onClick={() => { setKeyword(""); fetchJobs(); }}
                        style={{ marginLeft: "8px" }}
                    >
                        Reset
                    </button>
                </form>

                {loading ? (
                    <p>Loading jobs...</p>
                ) : jobs.length === 0 ? (
                    <p>No jobs found.</p>
                ) : (
                    jobs.map((job) => (
                        <div
                            key={job.id}
                            style={{
                                border: "1px solid #ccc",
                                borderRadius: "8px",
                                padding: "15px",
                                marginBottom: "12px",
                            }}
                        >
                            <h3>{job.title}</h3>
                            <p><strong>Company:</strong> {job.companyName || job.company}</p>
                            <p><strong>Location:</strong> {job.location}</p>
                            <p><strong>Salary:</strong> {job.salary}</p>
                            <p>{job.description}</p>
                            {applications.some(
                                (app) => app.jobTitle === job.title && app.companyName === (job.companyName || job.company)
                            ) ? (
                                <button disabled style={{ backgroundColor: "#ccc", cursor: "not-allowed" }}>
                                    Applied ✓
                                </button>
                            ) : (
                                <button onClick={() => handleApply(job.id)}>
                                    Apply Now
                                </button>
                            )}
                        </div>
                    ))
                )}
            </div>

            <hr />

            {/* SECTION 3: MY APPLICATIONS */}
            <div>
                <h2>My Applications</h2>
                {applications.length === 0 ? (
                    <p>You haven't applied to any jobs yet.</p>
                ) : (
                    applications.map((app) => (
                        <div
                            key={app.id}
                            style={{
                                border: "1px solid #aaa",
                                borderRadius: "8px",
                                padding: "12px",
                                marginBottom: "10px",
                            }}
                        >
                            <p><strong>Application ID:</strong> {app.id}</p>
                            <p><strong>Job Title:</strong> {app.jobTitle}</p>
                            <p><strong>Company:</strong> {app.companyName}</p>
                            <p><strong>Status:</strong> {app.status || "APPLIED"}</p>
                            <button onClick={() => handleDeleteApplication(app.id)}>
                                Withdraw Application
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default UserDashboard;