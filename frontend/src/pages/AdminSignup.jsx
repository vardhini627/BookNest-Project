import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function AdminSignup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await api.post("/admin/signup", {
        name,
        email,
        password
      });

      if (response.data.status === "success") {
        alert("Admin registered successfully!");
        navigate("/admin/login");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Admin registration failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="form-page">
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Admin Registration</h1>
        <p>Create your BookNest admin account.</p>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <label>Full Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter admin name"
          required
        />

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
          minLength={8}
          placeholder="Create password"
          required
        />

        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Registering..." : "Register Admin"}
        </button>

        <p>
          Already registered? <Link to="/admin/login">Admin Login</Link>
        </p>
      </form>
    </main>
  );
}