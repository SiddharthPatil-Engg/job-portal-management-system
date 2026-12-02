import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Jobs() {
    const [jobs, setJobs] = useState([]);
    const [keyword, setKeyword] = useState("");
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    const fetchJobs = async () => {
        try {
            setLoading(true);
            const response = await api.get("/jobs");
            setJobs(response.data);
        } catch (error) {
            console.error("Error fetching jobs:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!keyword.trim()) {
            fetchJobs();
            return;
        }
        try {
            setLoading(true);
            const response = await api.get(`/jobs/search/${keyword}`);
            setJobs(response.data);
        } catch (error) {
            console.error("Search error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleActionClick = () => {
        if (!token) {
            navigate("/login");
        } else if (role === "RECRUITER") {
            navigate("/recruiter-dashboard");
        } else {
            navigate("/user-dashboard");
        }
    };

    return (
        <div className="container">
            {/* Header & Search Bar */}
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "16px",
                    marginBottom: "28px",
                }}
            >
                <div>
                    <h1 style={{ marginBottom: "4px" }}>Explore Open Roles</h1>
                    <p style={{ color: "#64748b", margin: 0 }}>
                        Showing {jobs.length} available {jobs.length === 1 ? "position" : "positions"}
                    </p>
                </div>

                <form onSubmit={handleSearch} style={{ display: "flex", gap: "8px" }}>
                    <input
                        type="text"
                        placeholder="Search by title or keyword..."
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

            {/* Jobs Grid */}
            {loading ? (
                <div className="card">
                    <p>Loading available jobs...</p>
                </div>
            ) : jobs.length === 0 ? (
                <div className="card" style={{ textAlign: "center", padding: "40px 20px" }}>
                    <h3>No jobs found</h3>
                    <p style={{ color: "#64748b" }}>
                        Try a different keyword or reset your search.
                    </p>
                </div>
            ) : (
                <div className="jobs-grid">
                    {jobs.map((job) => (
                        <div
                            key={job.id}
                            className="card"
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "space-between",
                            }}
                        >
                            <div>
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "flex-start",
                                        gap: "8px",
                                        marginBottom: "6px",
                                    }}
                                >
                                    <h3 style={{ margin: 0, color: "#0f172a" }}>{job.title}</h3>
                                    <span className="badge badge-applied">{job.location}</span>
                                </div>

                                <p style={{ fontWeight: "600", color: "#2563eb", marginBottom: "10px" }}>
                                    {job.companyName || job.company}
                                </p>

                                <p style={{ fontSize: "14px", color: "#334155", marginBottom: "10px" }}>
                                    <strong>Salary:</strong> {job.salary}
                                </p>

                                <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "20px" }}>
                                    {job.description}
                                </p>
                            </div>

                            <button onClick={handleActionClick} className="btn-full">
                                {token ? "Go to Dashboard to Apply" : "Login to Apply"}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Jobs;