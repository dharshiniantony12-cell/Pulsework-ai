
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./Login.css";

const Register = () => {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();

        try {

            const response = await axios.post(
                "http://localhost:3000/api/auth/signup",
                {
                    name,
                    email,
                    password
                }
            );

            alert(response.data.message);

            navigate("/");

        } catch (error) {

            alert(
                error.response?.data?.message ||
                "Registration failed"
            );

        }
    };

    return (
        <div className="login-container">

            <form className="login-form" onSubmit={handleRegister}>

                <h1 className="login-logo">PulseWorks AI</h1>

                <h2 className="login-title">Create Account</h2>

                <div className="login-field">
                    <label>Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>

                <div className="login-field">
                    <label>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div className="login-field">
                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={8}
                        required
                    />
                </div>

                <button type="submit" className="login-button">
                    Register
                </button>

                <p className="login-register">
                    Already have an account?{" "}
                    <Link to="/">Login</Link>
                </p>

            </form>

        </div>
    );
};

export default Register;
