
import { useState } from "react";

import {
  PenLine,
  Sparkles,
  Eraser,
  Clock,
  Globe,
  Lock,
  Users,
  Send,
  Save,
  X,
  LoaderCircle
} from "lucide-react";

function JournalComposer({
  onSave,
  initialJournal,
  onCancel
}) {
  const [title, setTitle] = useState(
    initialJournal?.title ?? ""
  );

  const [content, setContent] = useState(
    initialJournal?.content ?? ""
  );

  const [category, setCategory] = useState(
    initialJournal?.category ?? "Journal"
  );

  const [visibility, setVisibility] = useState(
    initialJournal?.visibility ?? "private"
  );

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const [sessionDate] = useState(() => new Date());

  const isEditing = Boolean(initialJournal);

  const categories = [
    "Journal",
    "Shayari",
    "Poetry",
    "Music",
    "Movies",
    "Stories"
  ];

  const wordCount = content.trim()
    ? content.trim().split(/\s+/).length
    : 0;

  const characterCount = content.length;

  const visibilityDetails = {
    private: {
      icon: Lock,
      message: "Only you can access this journal."
    },

    close_friends: {
      icon: Users,
      message:
        "Only you can access this for now. Close Friends sharing is coming soon."
    },

    public: {
      icon: Globe,
      message:
        "Published moments appear in the community feed."
    }
  };

  const VisibilityIcon =
    visibilityDetails[visibility].icon;

  function clearComposer() {
    if (
      (title || content) &&
      !window.confirm("Clear your current writing?")
    ) {
      return;
    }

    setTitle("");
    setContent("");
    setCategory("Journal");
    setVisibility("private");
    setError("");
    setMessage("");
  }

  async function handleSave(status) {
    setError("");
    setMessage("");

    if (!content.trim()) {
      setError(
        "Write something before saving your moment."
      );
      return;
    }

    if (content.length > 30000) {
      setError(
        "Journal content cannot exceed 30,000 characters."
      );
      return;
    }

    setSaving(true);

    const journal = {
      title: title.trim() || "Untitled Moment",
      content,
      category,
      visibility,
      status
    };

    try {
      await onSave(journal);

      if (!isEditing) {
        setTitle("");
        setContent("");
        setCategory("Journal");
        setVisibility("private");

        setMessage(
          status === "draft"
            ? "Draft saved successfully."
            : "Moment saved successfully."
        );
      }

    } catch (err) {
      setError(
        err.status === 401
          ? "Your session has expired. Copy any unsaved writing before signing in again."
          : err.message
      );

    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="journal-composer">

      <div className="composer-heading">

        <div>
          <h2>
            <PenLine size={21} />

            {isEditing
              ? "Edit Moment"
              : "New Moment"}
          </h2>

          <div className="composer-date">
            <Clock size={13} />

            {sessionDate.toLocaleString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "numeric",
              minute: "2-digit"
            })}
          </div>
        </div>

        <button
          type="button"
          className="clear-button"
          onClick={clearComposer}
          disabled={saving}
        >
          <Eraser size={15} />
          Clear
        </button>

      </div>

      <p>Every thought deserves a place.</p>

      <input
        type="text"
        aria-label="Journal title"
        placeholder="Give your moment a title (optional)"
        value={title}
        maxLength={150}
        disabled={saving}
        onChange={(e) => {
          setTitle(e.target.value);
          setMessage("");
        }}
      />

      <textarea
        aria-label="Journal content"
        placeholder="Let your thoughts flow... This space is yours."
        value={content}
        rows={6}
        maxLength={30000}
        disabled={saving}
        onChange={(e) => {
          setContent(e.target.value);
          setError("");
          setMessage("");
        }}
      />

      <div className="writing-stats">

        <span>
          {wordCount} {wordCount === 1 ? "word" : "words"}
        </span>

        <span className="stats-dot">·</span>

        <span>{characterCount} characters</span>

      </div>

      <div className="composer-options">

        <select
          aria-label="Journal category"
          value={category}
          disabled={saving}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          aria-label="Journal visibility"
          value={visibility}
          disabled={saving}
          onChange={(e) =>
            setVisibility(e.target.value)
          }
        >
          <option value="private">Private</option>

          <option value="close_friends">
            Close Friends
          </option>

          <option value="public">Public</option>
        </select>

      </div>

      <div className="visibility-info">
        <VisibilityIcon size={15} />

        <span>
          {visibilityDetails[visibility].message}
        </span>
      </div>

      {error && (
        <div className="composer-error" role="alert">
          {error}
        </div>
      )}

      {message && (
        <p
          role="status"
          style={{ color: "var(--success)" }}
        >
          {message}
        </p>
      )}

      <div className="composer-actions">

        <button
          type="button"
          className="ai-button"
          disabled
          title="Writing Assistant — coming soon"
        >
          <Sparkles size={16} />
          Writing Assistant
        </button>

        {isEditing && (
          <button
            type="button"
            className="draft-button"
            onClick={onCancel}
            disabled={saving}
          >
            <X size={15} />
            Cancel
          </button>
        )}

        <button
          type="button"
          className="draft-button"
          disabled={saving}
          onClick={() => handleSave("draft")}
        >
          <Save size={15} />
          Save Draft
        </button>

        <button
          type="button"
          className="publish-button"
          disabled={saving}
          onClick={() => handleSave("published")}
        >
          {saving ? (
            <>
              <LoaderCircle size={15} />
              Saving...
            </>
          ) : (
            <>
              <Send size={15} />

              {initialJournal?.status === "published"
                ? "Update Journal"
                : "Post Moment"}
            </>
          )}
        </button>

      </div>

    </section>
  );
}

export default JournalComposer;
