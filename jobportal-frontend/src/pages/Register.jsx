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

        <div>

            <h1>Register</h1>

            <form onSubmit={handleRegister}>

                <div>

                    <label>Name</label>

                    <input
                        type="text"
                        value={name}
                        onChange={(e) =>
                            setName(e.target.value)
                        }
                    />

                </div>

                <br />

                <div>

                    <label>Email</label>

                    <input
                        type="email"
                        value={email}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                    />

                </div>

                <br />

                <div>

                    <label>Password</label>

                    <input
                        type="password"
                        value={password}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                    />

                </div>

                <br />

                <div>

                    <label>Role</label>

                    <select
                        value={role}
                        onChange={(e) =>
                            setRole(e.target.value)
                        }
                    >

                        <option value="USER">
                            User
                        </option>

                        <option value="RECRUITER">
                            Recruiter
                        </option>

                    </select>

                </div>

                <br />

                <button type="submit">
                    Register
                </button>

            </form>

        </div>
    );
}

export default Register;