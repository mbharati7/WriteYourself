
import {
  Globe,
  Lock,
  Users,
  Trash2,
  Pencil,
  Heart,
  Bookmark,
  UserRound
} from "lucide-react";

import { useJournals } from "../context/JournalContext";
import "./JournalCard.css";

function JournalCard({
  journal,
  onDelete,
  onEdit
}) {
  const {
    toggleLike,
    toggleBookmark
  } = useJournals();

  const visibilityIcons = {
    public: <Globe size={14} />,
    private: <Lock size={14} />,
    close_friends: <Users size={14} />
  };

  const visibilityLabels = {
    public: "Public",
    private: "Private",
    close_friends: "Close Friends"
  };

  return (
    <article className="journal-card">

      <div className="journal-card-header">

        <div className="journal-author">

          <div className="journal-author-avatar">
            {journal.authorName
              ? journal.authorName.charAt(0).toUpperCase()
              : <UserRound size={17} />}
          </div>

          <div>
            <strong>
              {journal.authorName || "Writer"}
            </strong>

            <small>
              {new Date(
                journal.createdAt
              ).toLocaleDateString("en-IN")}
            </small>
          </div>

        </div>

        <span className="visibility-label">
          {visibilityIcons[journal.visibility]}
          {visibilityLabels[journal.visibility]}
        </span>

      </div>

      <div style={{ marginTop: "16px" }}>
        <span className="category-label">
          {journal.category}
        </span>
      </div>

      <h3>{journal.title}</h3>

      <p className="journal-content">
        {journal.content}
      </p>

      {journal.status === "published" &&
        journal.visibility === "public" && (

          <div className="journal-social">

            <button
              className={`like-button ${
                journal.isLiked ? "liked" : ""
              }`}
              onClick={() => toggleLike(journal.id)}
              aria-pressed={journal.isLiked}
              aria-label="Toggle like"
              title="Temporary session like"
            >
              <Heart
                size={19}
                fill={
                  journal.isLiked
                    ? "currentColor"
                    : "none"
                }
              />

              {journal.likes}
            </button>

            <button
              className={`bookmark-button ${
                journal.isBookmarked
                  ? "bookmarked"
                  : ""
              }`}
              onClick={() =>
                toggleBookmark(journal.id)
              }
              aria-pressed={journal.isBookmarked}
              aria-label="Toggle bookmark"
              title="Temporary session bookmark"
            >
              <Bookmark
                size={19}
                fill={
                  journal.isBookmarked
                    ? "currentColor"
                    : "none"
                }
              />
            </button>

          </div>
      )}

      <div className="journal-card-footer">

        <small>
          {new Date(
            journal.createdAt
          ).toLocaleString()}
        </small>

        <span className="journal-status">
          {journal.status === "draft"
            ? "Draft"
            : "Published"}
        </span>

        {onEdit && (
          <button
            className="edit-button"
            onClick={() => onEdit(journal)}
          >
            <Pencil size={16} />

            {journal.status === "draft"
              ? "Resume Draft"
              : "Edit"}
          </button>
        )}

        {onDelete && (
          <button
            className="delete-button"
            aria-label="Delete journal"
            onClick={() => onDelete(journal.id)}
          >
            <Trash2 size={17} />
          </button>
        )}

      </div>

    </article>
  );
}

export default JournalCard;
