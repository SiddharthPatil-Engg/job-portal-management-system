import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await api.post("/auth/login", {
                email: email,
                password: password
            });

            const token = response.data;
            localStorage.setItem("token", token);

            // Read the role from the JWT token
            const payload = JSON.parse(atob(token.split(".")[1]));
            const role = payload.role;
            localStorage.setItem("role", role);

            alert("Login successful!");

            // Redirect to the matching dashboard
            if (role === "RECRUITER") {
                navigate("/recruiter-dashboard");
            } else if (role === "ADMIN") {
                navigate("/admin-dashboard");
            } else {
                navigate("/user-dashboard");
            }

        } catch (error) {
            console.error("Login Error:", error);

            if (error.response) {
                alert(
                    error.response.data?.message ||
                    error.response.data ||
                    "Invalid email or password!"
                );
            } else {
                alert("Backend is not responding. Check Spring Boot.");
            }
        }
    };

    return (
        <div>
            <h1>Login Page</h1>

            <form onSubmit={handleLogin}>
                <input
                    type="email"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <br /><br />

                <input
                    type="password"
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <br /><br />

                <button type="submit">
                    Login
                </button>
            </form>
        </div>
    );
}

export default Login;