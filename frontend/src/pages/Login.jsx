
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { post } from "../api.js";
import AuthLayout from "../components/AuthLayout.jsx";
import Icon from "../components/Icon.jsx";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await post("/user/signin", { email, password });

sessionStorage.setItem(
  "splitmateUserEmail",
  email.trim().toLowerCase()
);

navigate("/groups");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <form className="card glass auth-card" onSubmit={handleSubmit}>
        <h2>Welcome back</h2>
        <p className="tagline">
          Log in to split expenses with your people.
        </p>

        <label>Email</label>
        <div className="field">
          <span className="icon i-violet">
            <Icon name="mail" />
          </span>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </div>

        <label>Password</label>
        <div className="field">
          <span className="icon i-cyan">
            <Icon name="lock" />
          </span>
          <input
            type="password"
            placeholder="Your password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <div className="error-box">{error}</div>}

        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Logging in..." : "Log in"}
        </button>

        <p className="auth-switch">
          New here? <Link to="/signup">Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
