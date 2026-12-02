import { Link } from "react-router-dom";

function Home() {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    const getDashboardPath = () => {
        if (role === "RECRUITER") return "/recruiter-dashboard";
        if (role === "ADMIN") return "/admin-dashboard";
        return "/user-dashboard";
    };

    return (
        <div className="container">
            {/* Hero Section */}
            <div
                className="card"
                style={{
                    textAlign: "center",
                    padding: "60px 24px",
                    marginBottom: "40px",
                    background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
                    color: "#ffffff",
                    border: "none",
                }}
            >
                <h1 style={{ fontSize: "36px", color: "#ffffff", marginBottom: "14px" }}>
                    Find Your Next Opportunity
                </h1>
                <p
                    style={{
                        fontSize: "17px",
                        color: "#cbd5e1",
                        maxWidth: "600px",
                        margin: "0 auto 28px",
                    }}
                >
                    Connect with top companies, apply with your resume in one click, and track your
                    application status in real time.
                </p>

                <div style={{ display: "flex", justifyContent: "center", gap: "14px", flexWrap: "wrap" }}>
                    <Link to="/jobs">
                        <button style={{ padding: "12px 26px", fontSize: "15px" }}>
                            Browse Jobs
                        </button>
                    </Link>

                    {token ? (
                        <Link to={getDashboardPath()}>
                            <button
                                className="btn-secondary"
                                style={{ padding: "12px 26px", fontSize: "15px" }}
                            >
                                Go to Dashboard
                            </button>
                        </Link>
                    ) : (
                        <Link to="/register">
                            <button
                                className="btn-secondary"
                                style={{ padding: "12px 26px", fontSize: "15px" }}
                            >
                                Create Free Account
                            </button>
                        </Link>
                    )}
                </div>
            </div>

            {/* Feature Highlights */}
            <div style={{ marginBottom: "20px" }}>
                <h2 style={{ textAlign: "center", marginBottom: "24px" }}>
                    Why Use JobPortal?
                </h2>

                <div className="jobs-grid">
                    <div className="card">
                        <h3 style={{ color: "#2563eb", marginBottom: "8px" }}>
                            1. Verified Job Openings
                        </h3>
                        <p style={{ color: "#475569", fontSize: "14px" }}>
                            Explore curated software and tech roles posted directly by recruiters
                            with clear salary and location details.
                        </p>
                    </div>

                    <div className="card">
                        <h3 style={{ color: "#10b981", marginBottom: "8px" }}>
                            2. Live Status Tracking
                        </h3>
                        <p style={{ color: "#475569", fontSize: "14px" }}>
                            Upload your PDF resume once and track every application from Applied to
                            Shortlisted directly from your dashboard.
                        </p>
                    </div>

                    <div className="card">
                        <h3 style={{ color: "#0f172a", marginBottom: "8px" }}>
                            3. Built for Recruiters
                        </h3>
                        <p style={{ color: "#475569", fontSize: "14px" }}>
                            Post new openings, inspect candidate resumes instantly, and shortlist
                            top talent in a single click.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Home;