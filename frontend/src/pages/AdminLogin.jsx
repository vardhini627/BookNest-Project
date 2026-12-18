
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await api.post("/admin/login", {
        email: email,
        password: password
      });

      if (response.data.status === "success") {
        alert("Admin login successful!");
        navigate("/admin/dashboard");
      }

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to connect to server"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="form-page">
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Admin Login</h1>
        <p>Welcome to BookNest Admin Panel.</p>

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter admin email"
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter admin password"
          required
        />

        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Admin Login"}
        </button>

        <p>
          Don't have an admin account?{" "}
          <Link to="/admin/signup">Register Admin</Link>
        </p>

        <p>
          <Link to="/login">Back to User Login</Link>
        </p>

        <p>
          <Link to="/admin-forgot-password">
            Forgot Password?
          </Link>
        </p>
      </form>
    </main>
  );
}
