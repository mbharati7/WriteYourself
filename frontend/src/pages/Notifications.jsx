import UserAvatar from "../components/UserAvatar";
import { useState } from "react";

import {
  Bell,
  Heart,
  UserPlus,
  CheckCheck,
  RefreshCw,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import {
  useNotifications
} from "../context/NotificationContext";

import "./Notifications.css";

function formatDate(date) {
  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

function Notifications() {
  const {
    notifications,
    unreadCount,
    loading,
    error,
    busy,
    page,
    setPage,
    hasMore,
    markRead,
    markAllRead,
    refreshNotifications
  } = useNotifications();

  const [actionError, setActionError] =
    useState("");

  async function handleMarkRead(id) {
    setActionError("");

    try {
      await markRead(id);
    } catch (error) {
      setActionError(error.message);
    }
  }

  async function handleMarkAll() {
    setActionError("");

    try {
      await markAllRead();
    } catch (error) {
      setActionError(error.message);
    }
  }

  return (
    <section className="notifications-page">

      <header className="notifications-header">
        <div>
          <h1>Notifications</h1>

          <p>
            Stay connected with your writing community.
          </p>
        </div>

        <span className="notifications-count">
          {unreadCount} unread
        </span>
      </header>

      <div className="notifications-toolbar">

        <button
          className="notification-action"
          onClick={refreshNotifications}
          disabled={busy}
        >
          <RefreshCw size={17} />
          Refresh
        </button>

        <button
          className="notification-action"
          onClick={handleMarkAll}
          disabled={busy || unreadCount === 0}
        >
          <CheckCheck size={18} />
          Mark all as read
        </button>

      </div>

      {(error || actionError) && (
        <div
          className="notification-error"
          role="alert"
        >
          {actionError || error}
        </div>
      )}

      {loading && (
        <div className="notifications-empty">
          Loading notifications...
        </div>
      )}

      {!loading &&
        !error &&
        notifications.length === 0 && (
          <div className="notifications-empty">
            <Bell size={42} />

            <h3>You are all caught up!</h3>

            <p>
              New likes and follows will appear here.
            </p>
          </div>
        )}

      <div className="notifications-list">

        {notifications.map(notification => (
          <article
            key={notification.id}
            className={`notification-card ${
              notification.is_read
                ? "notification-read"
                : "notification-unread"
            }`}
          >

            <div
              className={`notification-icon ${
                notification.kind === "like"
                  ? "notification-like"
                  : "notification-follow"
              }`}
            >
              <div style={{ position: "relative", display: "flex" }}>

  <UserAvatar
    name={notification.actor_name || ""}
    ownerId={
      notification.actor_id ??
      notification.actor_user_id ??
      notification.actor?.id
    }
    avatarUrl={
      notification.actor_avatar_url ??
      notification.actor?.avatar_url
    }
    size={40}
    showHobby={false}
  />

  <span
    style={{
      position: "absolute",
      right: "-3px",
      bottom: "-3px",
      width: "18px",
      height: "18px",
      borderRadius: "50%",
      background: "#29223e",
      color: "#d5b8ff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      border: "1px solid #b89aed"
    }}
  >
    {notification.kind === "like"
      ? <Heart size={11} />
      : <UserPlus size={11} />}
  </span>

</div>
            </div>

            <div className="notification-content">

              <p>
                <strong>
                  {notification.actor_name}
                </strong>

                {notification.kind === "like"
                  ? " liked your journal"
                  : " started following you."}

                {notification.kind === "like" &&
                  notification.journal_title && (
                    <span className="notification-journal">
                      {" "}
                      “{notification.journal_title}”
                    </span>
                  )}
              </p>

              <time>
                {formatDate(
                  notification.created_at
                )}
              </time>

            </div>

            {!notification.is_read && (
              <button
                className="notification-read-button"
                onClick={() =>
                  handleMarkRead(notification.id)
                }
                disabled={busy}
              >
                Mark as read
              </button>
            )}

          </article>
        ))}

      </div>

      {(page > 0 || hasMore) && (
        <div className="notification-pagination">

          <button
            className="notification-action"
            disabled={
              page === 0 || loading || busy
            }
            onClick={() =>
              setPage(previous => previous - 1)
            }
          >
            <ChevronLeft size={18} />
            Previous
          </button>

          <span>Page {page + 1}</span>

          <button
            className="notification-action"
            disabled={
              !hasMore || loading || busy
            }
            onClick={() =>
              setPage(previous => previous + 1)
            }
          >
            Next
            <ChevronRight size={18} />
          </button>

        </div>
      )}

    </section>
  );
}

export default Notifications;