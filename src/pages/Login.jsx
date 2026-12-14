
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useShop } from "../context/ShopezContext";
import { validateEmail } from "../utils/validation";

export default function Login() {
  const { login } = useShop();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      return setError("Please enter a valid email address.");
    }

    if (password.length < 4) {
      return setError("Password must be at least 4 characters.");
    }

    setError("");

    const res = login(email.trim(), password);

    if (res.ok) {
      navigate(res.user.role === "admin" ? "/admin" : "/");
    } else {
      setError(res.message || "Invalid email or password.");
    }
  };

  return (
    <main className="container section auth-wrap">
      <div className="auth-card">

        <h2>Login to ShopEZ</h2>

        

        <div className="demo-creds">
          <small>
            <strong>Credentials</strong> admin@shopez.com / admin123
          </small>
          <br />
          
        </div>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Email</label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Password</label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <p className="error-msg">{error}</p>
          )}

          <button
            type="submit"
            className="btn-primary full-width"
          >
            Login
          </button>

        </form>

      </div>
    </main>
  );
}
