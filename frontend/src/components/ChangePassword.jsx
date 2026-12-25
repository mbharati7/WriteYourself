import { useState } from "react";

import {
  ShieldCheck,
  KeyRound,
  Eye,
  EyeOff,
  LoaderCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { changePassword } from "../services/passwordService";

import "./ChangePassword.css";

function ChangePassword() {
  const { token } = useAuth();

  const [expanded, setExpanded] = useState(false);

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPasswords, setShowPasswords] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  function resetForm() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowPasswords(false);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (newPassword.length < 8) {
      setError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword === currentPassword) {
      setError(
        "New password must be different from your current password."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await changePassword(
        {
          current_password: currentPassword,
          new_password: newPassword
        },
        token
      );

      resetForm();

      window.alert(
        "Password changed successfully! Please sign in with your new password."
      );

      window.location.replace("/login");

    } catch (error) {
      setError(
        error.message || "Unable to change password."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="security-card">

      <div className="security-heading">

        <div className="security-icon">
          <ShieldCheck size={24} />
        </div>

        <div>
          <h2>Account Security</h2>

          <p>
            Manage your password and protect your account.
          </p>
        </div>

      </div>

      {!expanded ? (

        <button
          type="button"
          className="security-button"
          onClick={() => setExpanded(true)}
        >
          <KeyRound size={17} />
          Change Password
        </button>

      ) : (

        <form
          className="security-form"
          onSubmit={handleSubmit}
        >

          <label>
            Current Password

            <input
              type={showPasswords ? "text" : "password"}
              value={currentPassword}
              onChange={(event) =>
                setCurrentPassword(event.target.value)
              }
              autoComplete="current-password"
              maxLength={128}
              disabled={loading}
              required
            />
          </label>

          <label>
            New Password

            <input
              type={showPasswords ? "text" : "password"}
              value={newPassword}
              onChange={(event) =>
                setNewPassword(event.target.value)
              }
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              disabled={loading}
              required
            />
          </label>

          <label>
            Confirm New Password

            <input
              type={showPasswords ? "text" : "password"}
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              disabled={loading}
              required
            />
          </label>

          <button
            type="button"
            className="security-toggle"
            onClick={() =>
              setShowPasswords((previous) => !previous)
            }
          >
            {showPasswords
              ? <EyeOff size={17} />
              : <Eye size={17} />}

            {showPasswords
              ? "Hide passwords"
              : "Show passwords"}
          </button>

          <div className="security-notice">
            Changing your password will sign you out
            of your existing sessions.
            Your saved journals will remain unchanged.
          </div>

          {error && (
            <p
              className="security-error"
              role="alert"
            >
              {error}
            </p>
          )}

          <div className="security-actions">

            <button
              type="button"
              className="security-cancel"
              disabled={loading}
              onClick={() => {
                resetForm();
                setExpanded(false);
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="security-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={17}
                    className="security-spinner"
                  />
                  Updating...
                </>
              ) : (
                "Update Password"
              )}
            </button>

          </div>

        </form>

      )}

    </section>
  );
}

export default ChangePassword;