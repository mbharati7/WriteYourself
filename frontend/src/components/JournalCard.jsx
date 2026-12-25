import {
  Globe,
  Lock,
  Users,
  Trash2,
  Pencil,
  Heart,
  Bookmark
} from "lucide-react";

import { useJournals } from "../context/JournalContext";

import UserAvatar from "./UserAvatar";

import "./JournalCard.css";


function JournalCard({
  journal,
  onDelete,
  onEdit
}) {

  const {
    toggleLike,
    toggleBookmark,
    reactionPending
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


  const isPending = Boolean(
    reactionPending?.[journal.id]
  );


  return (

    <article className="journal-card">

      <div className="journal-card-header">

        <div className="journal-author">

          <UserAvatar
            name={journal.authorName || "Writer"}
            ownerId={journal.userId}
            size={42}
          />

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
              type="button"
              className={`like-button ${
                journal.isLiked ? "liked" : ""
              }`}
              onClick={() =>
                toggleLike(journal.id)
              }
              disabled={isPending}
              aria-pressed={journal.isLiked}
              aria-label={
                journal.isLiked
                  ? "Unlike journal"
                  : "Like journal"
              }
              title={
                journal.isLiked
                  ? "Unlike journal"
                  : "Like journal"
              }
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
              type="button"
              className={`bookmark-button ${
                journal.isBookmarked
                  ? "bookmarked"
                  : ""
              }`}
              onClick={() =>
                toggleBookmark(journal.id)
              }
              disabled={isPending}
              aria-pressed={journal.isBookmarked}
              aria-label={
                journal.isBookmarked
                  ? "Remove bookmark"
                  : "Bookmark journal"
              }
              title={
                journal.isBookmarked
                  ? "Remove bookmark"
                  : "Bookmark journal"
              }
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
            type="button"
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
            type="button"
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