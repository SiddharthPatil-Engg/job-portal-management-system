import { useEffect, useState } from "react";
import api from "../services/api";

function AdminDashboard() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalJobs: 0,
        totalApplications: 0,
    });
    const [users, setUsers] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [spamReport, setSpamReport] = useState(null);
    const [spamLoading, setSpamLoading] = useState(false);

    const fetchAdminData = async () => {
        try {
            setLoading(true);
            const [statsRes, usersRes, jobsRes, appsRes] = await Promise.all([
                api.get("/admin/stats"),
                api.get("/admin/users"),
                api.get("/admin/jobs"),
                api.get("/admin/applications"),
            ]);

            setStats(statsRes.data);
            setUsers(usersRes.data);
            setJobs(jobsRes.data);
            setApplications(appsRes.data);
        } catch (error) {
            console.error("Error loading admin dashboard:", error);
            alert("Could not load admin data. Make sure you are logged in as ADMIN.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAdminData();
    }, []);

    const handleDeleteUser = async (userId) => {
        if (!window.confirm("Are you sure you want to delete this user?")) return;
        try {
            await api.delete(`/admin/users/${userId}`);
            alert("User deleted!");
            fetchAdminData();
        } catch (error) {
            console.error("Error deleting user:", error);
            alert("Failed to delete user.");
        }
    };

    const handleDeleteJob = async (jobId) => {
        if (!window.confirm("Are you sure you want to delete this job?")) return;
        try {
            await api.delete(`/admin/jobs/${jobId}`);
            alert("Job deleted!");
            fetchAdminData();
        } catch (error) {
            console.error("Error deleting job:", error);
            alert("Failed to delete job.");
        }
    };
const handleSpamScan = async () => {
    try {
        setSpamLoading(true);
        setSpamReport(null);
        const response = await api.get("/ai/spam-check");
        setSpamReport(response.data.report);
    } catch (error) {
        console.error("AI Spam Scan error:", error);
        alert("Could not run AI spam scan.");
    } finally {
        setSpamLoading(false);
    }
};

    const getStatusBadge = (status) => {
        const current = (status || "APPLIED").toUpperCase();
        if (current === "SHORTLISTED") return "badge badge-shortlisted";
        if (current === "REJECTED") return "badge badge-rejected";
        return "badge badge-applied";
    };

    if (loading) {
        return (
            <div className="container">
                <div className="card">
                    <p>Loading Admin Dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            {/* Header */}
            <div style={{ marginBottom: "24px" }}>
                <h1>Admin Control Panel</h1>
                <p style={{ color: "#64748b" }}>
                    Monitor platform activity, manage registered users, and moderate job postings.
                </p>
            </div>

            {/* Stats Row */}
            <div className="jobs-grid" style={{ marginBottom: "32px" }}>
                <div className="card">
                    <p style={{ color: "#64748b", fontSize: "14px", fontWeight: "600" }}>TOTAL USERS</p>
                    <p style={{ fontSize: "32px", fontWeight: "700", color: "#2563eb", margin: "4px 0 0" }}>
                        {stats.totalUsers}
                    </p>
                </div>
                <div className="card">
                    <p style={{ color: "#64748b", fontSize: "14px", fontWeight: "600" }}>TOTAL JOBS</p>
                    <p style={{ fontSize: "32px", fontWeight: "700", color: "#10b981", margin: "4px 0 0" }}>
                        {stats.totalJobs}
                    </p>
                </div>
                <div className="card">
                    <p style={{ color: "#64748b", fontSize: "14px", fontWeight: "600" }}>TOTAL APPLICATIONS</p>
                    <p style={{ fontSize: "32px", fontWeight: "700", color: "#0f172a", margin: "4px 0 0" }}>
                        {stats.totalApplications}
                    </p>
                </div>
            </div>

            {/* AI SPAM / FAKE JOB DETECTOR */}
            <div className="card" style={{ marginBottom: "32px", borderLeft: "4px solid #ef4444" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
                    <div>
                        <h2 style={{ margin: 0 }}>🛡️ AI Spam & Fake Job Detector</h2>
                        <p style={{ color: "#64748b", fontSize: "14px", margin: "4px 0 0" }}>
                            Scan all posted jobs for scam patterns, gibberish, or unrealistic salaries.
                        </p>
                    </div>
                    <button
                        onClick={handleSpamScan}
                        disabled={spamLoading}
                        className="btn-danger"
                    >
                        {spamLoading ? "Scanning Jobs..." : "Run AI Spam Scan"}
                    </button>
                </div>

                {spamReport && (
                    <div style={{ marginTop: "16px", paddingTop: "14px", borderTop: "1px solid #e2e8f0" }}>
                        <pre
                            style={{
                                whiteSpace: "pre-wrap",
                                fontFamily: "inherit",
                                fontSize: "14px",
                                color: "#1e293b",
                            }}
                        >
                            {spamReport}
                        </pre>
                    </div>
                )}
            </div>

            {/* SECTION 1: MANAGE USERS */}
            <div style={{ marginBottom: "36px" }}>
                <h2>Registered Users ({users.length})</h2>
                {users.length === 0 ? (
                    <div className="card"><p>No users found.</p></div>
                ) : (
                    <div className="jobs-grid">
                        {users.map((user) => (
                            <div key={user.id} className="card">
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        marginBottom: "8px",
                                    }}
                                >
                                    <h3 style={{ margin: 0 }}>{user.name || `User #${user.id}`}</h3>
                                    <span className="badge badge-applied">{user.role}</span>
                                </div>
                                <p style={{ fontSize: "14px", color: "#475569", marginBottom: "14px" }}>
                                    {user.email}
                                </p>
                                {user.role !== "ADMIN" && (
                                    <button
                                        onClick={() => handleDeleteUser(user.id)}
                                        className="btn-danger btn-full"
                                    >
                                        Delete User
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* SECTION 2: MANAGE ALL JOBS */}
            <div style={{ marginBottom: "36px" }}>
                <h2>All Posted Jobs ({jobs.length})</h2>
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
                                    <p style={{ fontSize: "14px", color: "#475569", marginBottom: "14px" }}>
                                        <strong>Salary:</strong> {job.salary}
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleDeleteJob(job.id)}
                                    className="btn-danger btn-full"
                                >
                                    Remove Job
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* SECTION 3: ALL APPLICATIONS */}
            <div>
                <h2>All Applications ({applications.length})</h2>
                {applications.length === 0 ? (
                    <div className="card"><p>No applications yet.</p></div>
                ) : (
                    <div className="jobs-grid">
                        {applications.map((app) => (
                            <div key={app.id} className="card">
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        marginBottom: "8px",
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
                                <p style={{ fontSize: "14px", color: "#64748b" }}>
                                    <strong>Company:</strong> {app.companyName}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminDashboard;