
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import socket from "../socket/socket";
import "./Login.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }

    try {
      setLoading(true);

      // Send login details to backend
      const response = await axios.post(
        "http://localhost:3000/api/auth/login",
        {
          email,
          password,
        }
      );

      // Get JWT token from backend
      const token = response.data.token;

      if (!token) {
        throw new Error("JWT token not received from server");
      }

      // Store JWT token
      localStorage.setItem("token", token);

      // Store user details
      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      // Send JWT token while connecting Socket.IO
      socket.auth = {
        token: token,
      };

      // Connect Socket.IO after successful login
      socket.connect();

      alert("Login successful!");

      // Navigate to Tasks page
      navigate("/tasks");

    } catch (error) {
      console.error("Login error:", error);

      // Remove stored data if login fails
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      alert(
        error.response?.data?.message ||
        error.message ||
        "Login failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleLogin}>

        <h1 className="login-logo">PulseWorks AI</h1>

        <h2 className="login-title">Welcome back</h2>

        <div className="login-field">
          <label>Email</label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />
        </div>

        <div className="login-field">
          <label>Password</label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />
        </div>

        <button
          type="submit"
          className="login-button"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="login-register">
          New workspace?{" "}
          <Link to="/register">
            Create workspace / Register
          </Link>
        </p>

      </form>
    </div>
  );
};

export default Login;
