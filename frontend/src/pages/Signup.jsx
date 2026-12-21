import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { post } from "../api.js";
import AuthLayout from "../components/AuthLayout.jsx";
import Icon from "../components/Icon.jsx";

export default function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await post("/user/signup", { name, email, password });
      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <form className="card glass auth-card" onSubmit={handleSubmit}>
        <h2>Create your account</h2>
        <p className="tagline">Free forever. Takes 10 seconds.</p>

        <label>Name</label>
        <div className="field">
          <span className="icon i-pink"><Icon name="user" /></span>
          <input placeholder="Aditi" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>

        <label>Email</label>
        <div className="field">
          <span className="icon i-violet"><Icon name="mail" /></span>
          <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>

        <label>Password</label>
        <div className="field">
          <span className="icon i-cyan"><Icon name="lock" /></span>
          <input type="password" placeholder="Choose a password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>

        {error && <div className="error-box">{error}</div>}

        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Creating..." : "Sign up"}
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}