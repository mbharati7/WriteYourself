
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Feather,
  UserRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  Heart,
  ShieldCheck,
  LoaderCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "./Auth.css";

function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e) {
    e.preventDefault();

    setError("");

    if (name.trim().length < 2) {
      setError("Please enter a valid name.");
      return;
    }

    if (password.length < 8) {
      setError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await signup({
        name: name.trim(),
        email: email.trim(),
        password
      });

      navigate("/login", { replace: true });

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-container">

        {/* Branding section */}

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
              BEGIN YOUR JOURNEY
            </span>

            <h1>
              Make space
              <span> for yourself.</span>
            </h1>

            <p>
              Capture your moments, express your
              emotions and share your creativity
              with a community that values words.
            </p>

            <div className="auth-features">

              <div>
                <ShieldCheck size={20} />
                Choose who sees your writing.
              </div>

              <div>
                <Heart size={20} />
                Find stories that resonate.
              </div>

              <div>
                <Sparkles size={20} />
                Let your creativity grow.
              </div>

            </div>

          </div>

          <div className="auth-quote">
            “The first word is the beginning of
            something beautiful.”
          </div>

        </section>

        {/* Signup form */}

        <section className="auth-form-section">

          <div className="auth-card">

            <div className="auth-card-heading">

              <span className="auth-eyebrow">
                YOUR STORY STARTS HERE
              </span>

              <h2>Create your account.</h2>

              <p>A new chapter begins with you.</p>

            </div>

            <form onSubmit={handleSignup}>

              <div className="auth-field">

                <label htmlFor="signup-name">
                  Full name
                </label>

                <div className="auth-input">
                  <UserRound size={18} />

                  <input
                    id="signup-name"
                    type="text"
                    placeholder="Your name"
                    value={name}
                    autoComplete="name"
                    maxLength={100}
                    disabled={loading}
                    onChange={(e) =>
                      setName(e.target.value)
                    }
                    required
                  />
                </div>

              </div>

              <div className="auth-field">

                <label htmlFor="signup-email">
                  Email address
                </label>

                <div className="auth-input">
                  <Mail size={18} />

                  <input
                    id="signup-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    autoComplete="email"
                    maxLength={255}
                    disabled={loading}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    required
                  />
                </div>

              </div>

              <div className="auth-field">

                <label htmlFor="signup-password">
                  Password
                </label>

                <div className="auth-input">
                  <Lock size={18} />

                  <input
                    id="signup-password"
                    type={
                      showPassword ? "text" : "password"
                    }
                    placeholder="At least 8 characters"
                    value={password}
                    autoComplete="new-password"
                    maxLength={128}
                    disabled={loading}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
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

              <div className="auth-field">

                <label htmlFor="confirm-password">
                  Confirm password
                </label>

                <div className="auth-input">
                  <Lock size={18} />

                  <input
                    id="confirm-password"
                    type={
                      showPassword ? "text" : "password"
                    }
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    autoComplete="new-password"
                    disabled={loading}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    required
                  />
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
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

            </form>

            <div className="auth-divider" />

            <p className="auth-switch">
              Already have an account?{" "}
              <Link to="/login">Sign in</Link>
            </p>

          </div>

        </section>

      </div>
    </div>
  );
}

export default Signup;
