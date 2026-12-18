
import { useState } from "react";
import api from "../services/api";

export default function ContactUs() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await api.post("/contact", form);

      alert(
        response.data.message ||
        "Thank you for contacting BookNest!"
      );

      setForm({
        name: "",
        email: "",
        message: "",
      });

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to send message. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="form-page">
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Contact Us</h1>
        <p>Have a question or suggestion? Send us a message.</p>

        <label>Name</label>
        <input
          type="text"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
          required
        />

        <label>Email</label>
        <input
          type="email"
          value={form.email}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
          required
        />

        <label>Message</label>
        <textarea
          rows={5}
          value={form.message}
          onChange={(e) =>
            setForm({ ...form, message: e.target.value })
          }
          required
        />

        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Sending..." : "Send Message"}
        </button>
      </form>
    </main>
  );
}
