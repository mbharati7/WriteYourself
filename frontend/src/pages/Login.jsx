
import { useState } from "react";

import {
  Link,
  useNavigate
} from "react-router-dom";

import {
  Feather,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  BookOpen,
  Heart,
  LoaderCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "./Auth.css";

function Login() {
  const { login } = useAuth();

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login({
        email: email.trim(),
        password
      });

      navigate("/", { replace: true });

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">

      <div className="auth-container">

        {/* Left branding section */}

        <section className="auth-brand-section">

          <Link to="/" className="auth-brand">

            <div className="auth-logo">
              <Feather size={28} />
            </div>

            <div>
              <h2>WriteYourself</h2>
              <p>Write • Share • Inspire</p>
            </div>

          </Link>

          <div className="auth-intro">

            <span className="auth-eyebrow">
              YOUR CREATIVE SPACE
            </span>

            <h1>
              Every thought
              <span> has a story.</span>
            </h1>

            <p>
              A little corner of the world where
              your thoughts, feelings and stories
              can truly belong.
            </p>

            <div className="auth-features">

              <div>
                <BookOpen size={20} />
                Write without boundaries.
              </div>

              <div>
                <Heart size={20} />
                Connect through words.
              </div>

              <div>
                <Sparkles size={20} />
                Discover new perspectives.
              </div>

            </div>

          </div>

          <div className="auth-quote">
            “Your voice is worth listening to.”
          </div>

        </section>

        {/* Login form */}

        <section className="auth-form-section">

          <div className="auth-card">

            <div className="auth-card-heading">

              <span className="auth-eyebrow">
                GOOD TO SEE YOU
              </span>

              <h2>Welcome back.</h2>

              <p>Your story is waiting for you.</p>

            </div>

            <form onSubmit={handleLogin}>

              <div className="auth-field">

                <label htmlFor="login-email">
                  Email address
                </label>

                <div className="auth-input">

                  <Mail size={18} />

                  <input
                    id="login-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    autoComplete="email"
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    disabled={loading}
                    required
                  />

                </div>

              </div>

              <div className="auth-field">

                <label htmlFor="login-password">
                  Password
                </label>

                <div className="auth-input">

                  <Lock size={18} />

                  <input
                    id="login-password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    placeholder="Enter your password"
                    value={password}
                    autoComplete="current-password"
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    disabled={loading}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                  >
                    {showPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>

                </div>

              </div>

              {error && (
                <p className="auth-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle size={18} />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

            </form>

            <div className="auth-divider" />

            <p className="auth-switch">
              New to WriteYourself?{" "}
              <Link to="/signup">
                Create an account
              </Link>
            </p>

          </div>

        </section>

      </div>

    </div>
  );
}

export default Login;
