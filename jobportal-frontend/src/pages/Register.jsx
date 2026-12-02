import { useState } from "react";
import api from "../services/api";

function Register() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("USER");

    const handleRegister = async (e) => {

        e.preventDefault();

        try {

            const response = await api.post("/auth/register", {

                name: name,
                email: email,
                password: password,
                role: role

            });

            console.log(response.data);

            alert("Registration successful!");

        } catch (error) {

              console.log("Registration Error:", error);

              if (error.response) {

                  console.log("Status:", error.response.status);

                  console.log("Response:", error.response.data);

                  alert(
                      "Registration Failed: " +
                      error.response.status +
                      " - " +
                      JSON.stringify(error.response.data)
                  );

              } else if (error.request) {

                  alert("Backend is not responding. Check Spring Boot.");

              } else {

                  alert("Error: " + error.message);

              }
          }
    };

    return (
            <div className="auth-wrapper">
                <div className="auth-card">
                    <h1>Create Account</h1>
                    <p className="auth-subtitle">Join JobPortal as a Candidate or Recruiter</p>

                    <form onSubmit={handleRegister}>
                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                placeholder="Siddharth Patil"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                placeholder="Create a strong password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Account Role</label>
                            <select value={role} onChange={(e) => setRole(e.target.value)}>
                                <option value="USER">Job Seeker (Candidate)</option>
                                <option value="RECRUITER">Recruiter</option>
                            </select>
                        </div>

                        <button type="submit" className="btn-full">
                            Register
                        </button>
                    </form>
                </div>
            </div>
        );
}

export default Register;