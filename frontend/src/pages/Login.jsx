
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      const response = await api.post("/login", {
        email: email,
        password: password
      });

      if (response.data.status === "success") {
        alert("Login successful!");
        navigate("/explore");
      } else {
        alert(response.data.message || "Invalid credentials");
      }

    } catch (error) {
      console.log("Login Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to connect to server"
      );
    }
  }

  return (
    <main className="form-page">
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Welcome Back!</h1>
        <p>Login to continue reading.</p>

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button className="btn" type="submit">
          Login
        </button>

        <p>
          New to BookNest? <Link to="/signup">Create an account</Link>
        </p>
      </form>
    </main>
  );
}
