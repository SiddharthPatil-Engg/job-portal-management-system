import { Link, useNavigate } from "react-router-dom";

function Navbar() {
    const navigate = useNavigate();
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    const getDashboardPath = () => {
        if (role === "RECRUITER") return "/recruiter-dashboard";
        if (role === "ADMIN") return "/admin-dashboard";
        return "/user-dashboard";
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        navigate("/login");
    };

    return (
        <nav
            style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 24px",
                backgroundColor: "#1e293b",
                color: "white",
            }}
        >
            <div style={{ fontWeight: "bold", fontSize: "20px" }}>
                <Link to="/" style={{ color: "white", textDecoration: "none" }}>
                    JobPortal
                </Link>
            </div>

            <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                <Link to="/" style={{ color: "white", textDecoration: "none" }}>
                    Home
                </Link>
                <Link to="/jobs" style={{ color: "white", textDecoration: "none" }}>
                    Jobs
                </Link>

                {token ? (
                    <>
                        <Link
                            to={getDashboardPath()}
                            style={{ color: "#38bdf8", textDecoration: "none", fontWeight: "bold" }}
                        >
                            Dashboard
                        </Link>
                        <button
                            onClick={handleLogout}
                            style={{
                                backgroundColor: "#ef4444",
                                color: "white",
                                border: "none",
                                padding: "6px 12px",
                                borderRadius: "4px",
                                cursor: "pointer",
                            }}
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" style={{ color: "white", textDecoration: "none" }}>
                            Login
                        </Link>
                        <Link to="/register" style={{ color: "white", textDecoration: "none" }}>
                            Register
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;