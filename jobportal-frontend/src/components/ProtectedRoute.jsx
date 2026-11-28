import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRole }) {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    // If not logged in, send back to login page
    if (!token) {
        return <Navigate to="/login" />;
    }

    // If logged in with the wrong role, send back to login page
    if (allowedRole && role !== allowedRole) {
        return <Navigate to="/login" />;
    }

    return children;
}

export default ProtectedRoute;