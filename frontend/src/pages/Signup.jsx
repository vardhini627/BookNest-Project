
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { Eye, EyeOff } from "lucide-react";

export default function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await api.post("/signup", {
        name,
        email,
        password,
        address,
        phone,
        gender
      });

      if (response.data.status === "success") {
        alert("Registration successful!");
        navigate("/login");
      }
    } catch (error) {
      console.log("Signup Error:", error);

      setError(
        error.response?.data?.message ||
        "Unable to create account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="form-page">
      <form className="form-card signup-card" onSubmit={handleSubmit}>
        <h1>Create Account</h1>
        <p>Join the BookNest reading community.</p>

        <label>Username</label>
        <input
          type="text"
          placeholder="Enter username"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Address</label>
        <input
          type="text"
          placeholder="Enter your address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
        />

        <label>Password</label>
        <div className="password-wrapper">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        <label>Phone Number</label>
        <input
          type="tel"
          placeholder="Enter 10-digit phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          pattern="[0-9]{10}"
          maxLength={10}
          required
        />

        <label>Gender</label>
        <div className="gender-options">
          {["Male", "Female", "Other"].map((item) => (
            <label key={item}>
              <input
                type="radio"
                name="gender"
                value={item}
                checked={gender === item}
                onChange={(e) => setGender(e.target.value)}
                required
              />
              {item}
            </label>
          ))}
        </div>

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <button
          className="btn signup-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? "Registering..." : "Register as User"}
        </button>

        <p>
          Already registered? <Link to="/login">Login</Link>
        </p>
      </form>
    </main>
  );
}
