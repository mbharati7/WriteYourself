import { useEffect, useState } from "react";

import {
  Users,
  Search,
  UserPlus,
  UserMinus,
  RefreshCw,
  Lock,
  HeartHandshake,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import { discoverUsers } from "../services/discoveryService";

import {
  getCloseFriends,
  addCloseFriend,
  removeCloseFriend,
  getCloseFriendsFeed,
} from "../services/closeFriendService";

import "./CloseFriends.css";

const PAGE_SIZE = 20;

function getInitials(name) {
  return (
    name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "U"
  );
}

function CloseFriends() {
  const { token } = useAuth();

  const [tab, setTab] = useState("circle");

  const [friends, setFriends] = useState([]);
  const [writers, setWriters] = useState([]);
  const [feed, setFeed] = useState([]);

  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const friendIds = new Set(
    friends.map((friend) => friend.id)
  );

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      if (!token) return;

      setLoading(true);
      setError("");

      if (tab === "shared") {
        setFeed([]);
      }

      try {
        if (tab === "circle") {
          const [closeFriends, discovery] =
            await Promise.all([
              getCloseFriends(token),

              discoverUsers(
                token,
                query,
                PAGE_SIZE,
                page * PAGE_SIZE
              ),
            ]);

          if (!cancelled) {
            setFriends(closeFriends);
            setWriters(discovery.users);
            setHasMore(discovery.has_more);
          }
        } else {
          const journals =
            await getCloseFriendsFeed(token);

          if (!cancelled) {
            setFeed(journals);
          }
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error.message ||
              "Unable to load Close Friends data."
          );

          setFeed([]);
          setFriends([]);
          setWriters([]);
          setHasMore(false);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [token, tab, query, page, refreshKey]);

  // Refresh shared writings when returning to the browser.

  useEffect(() => {
    if (tab !== "shared") return;

    function refreshFeed() {
      setFeed([]);
      setLoading(true);

      setRefreshKey((previous) => previous + 1);
    }

    window.addEventListener("focus", refreshFeed);

    return () => {
      window.removeEventListener(
        "focus",
        refreshFeed
      );
    };
  }, [tab]);

  function changeTab(nextTab) {
    if (nextTab === tab) return;

    setFeed([]);
    setError("");
    setLoading(true);
    setTab(nextTab);
  }

  function handleSearch(event) {
    event.preventDefault();

    setLoading(true);
    setQuery(search.trim());
    setPage(0);

    setRefreshKey((previous) => previous + 1);
  }

  async function handleToggleFriend(writer) {
    if (busy) return;

    const alreadyAdded = friendIds.has(writer.id);

    if (alreadyAdded) {
      const confirmed = window.confirm(
        `Remove ${writer.name} from Close Friends? They will lose permission to retrieve your Close Friends journals.`
      );

      if (!confirmed) return;
    }

    setBusy(true);
    setError("");

    try {
      if (alreadyAdded) {
        await removeCloseFriend(
          writer.id,
          token
        );

        setFriends((previous) =>
          previous.filter(
            (friend) => friend.id !== writer.id
          )
        );
      } else {
        const newFriend =
          await addCloseFriend(writer.id, token);

        setFriends((previous) => [
          ...previous.filter(
            (friend) => friend.id !== newFriend.id
          ),
          newFriend,
        ]);
      }
    } catch (error) {
      setError(
        error.message ||
          "Unable to update Close Friends."
      );
    } finally {
      setBusy(false);
    }
  }

  function renderWriter(writer) {
    const alreadyAdded = friendIds.has(writer.id);

    return (
      <article
        className="cf-writer-card"
        key={writer.id}
      >
        <div className="cf-avatar">
          {getInitials(writer.name)}
        </div>

        <div className="cf-writer-info">
          <h3>{writer.name}</h3>

          <p>
            {writer.bio ||
              "Write. Share. Inspire."}
          </p>
        </div>

        <button
          type="button"
          disabled={busy || loading}
          className={
            alreadyAdded
              ? "cf-action-btn remove"
              : "cf-action-btn"
          }
          onClick={() =>
            handleToggleFriend(writer)
          }
        >
          {alreadyAdded ? (
            <>
              <UserMinus size={16} />
              Remove
            </>
          ) : (
            <>
              <UserPlus size={16} />
              Add
            </>
          )}
        </button>
      </article>
    );
  }

  return (
    <section className="wy-close-friends">
      <header className="cf-header">
        <div className="cf-header-icon">
          <HeartHandshake size={30} />
        </div>

        <h1>Close Friends</h1>

        <p>
          A little space for the people you trust
          with your more personal thoughts.
        </p>
      </header>

      <div className="cf-tabs">
        <button
          type="button"
          disabled={busy}
          className={tab === "circle" ? "active" : ""}
          onClick={() => changeTab("circle")}
        >
          <Users size={18} />
          My circle
        </button>

        <button
          type="button"
          disabled={busy}
          className={tab === "shared" ? "active" : ""}
          onClick={() => changeTab("shared")}
        >
          <Lock size={17} />
          Shared with me
        </button>
      </div>

      {error && (
        <div className="cf-error" role="alert">
          {error}
        </div>
      )}

      {tab === "circle" ? (
        <>
          <div className="cf-summary">
            <HeartHandshake size={32} />

            <div>
              <strong>
                {loading ? "..." : friends.length}
              </strong>

              <p>People in your circle</p>
            </div>
          </div>

          <div className="cf-section">
            <h2>Your Close Friends</h2>

            {loading ? (
              <div className="cf-empty">
                Loading your circle...
              </div>
            ) : friends.length === 0 ? (
              <div className="cf-empty">
                Your circle is empty. Add people
                you trust using the search below.
              </div>
            ) : (
              friends.map(renderWriter)
            )}
          </div>

          <div className="cf-section">
            <h2>Find people</h2>

            <form
              className="cf-search"
              onSubmit={handleSearch}
            >
              <Search size={20} />

              <input
                type="search"
                aria-label="Search for close friends"
                placeholder="Search writers by name..."
                maxLength={100}
                value={search}
                disabled={busy}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

              <button
                type="submit"
                className="cf-action-btn"
                disabled={busy || loading}
              >
                Search
              </button>
            </form>

            {loading ? (
              <div className="cf-empty">
                Finding writers...
              </div>
            ) : writers.length === 0 ? (
              <div className="cf-empty">
                No writers found.
              </div>
            ) : (
              writers.map(renderWriter)
            )}

            {!loading &&
              (page > 0 || hasMore) && (
                <div className="cf-pagination">
                  <button
                    disabled={page === 0 || busy}
                    onClick={() =>
                      setPage(
                        (previous) => previous - 1
                      )
                    }
                  >
                    <ChevronLeft size={17} />
                    Previous
                  </button>

                  <span>Page {page + 1}</span>

                  <button
                    disabled={!hasMore || busy}
                    onClick={() =>
                      setPage(
                        (previous) => previous + 1
                      )
                    }
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>
                </div>
              )}
          </div>
        </>
      ) : (
        <div className="cf-section">
          <div className="cf-section-heading">
            <h2>Writings shared with you</h2>

            <button
              type="button"
              className="cf-refresh"
              disabled={loading}
              onClick={() => {
                setFeed([]);
                setLoading(true);

                setRefreshKey(
                  (previous) => previous + 1
                );
              }}
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="cf-empty">
              Checking shared journals...
            </div>
          ) : error ? (
            <div className="cf-empty">
              Unable to retrieve shared writings.
            </div>
          ) : feed.length === 0 ? (
            <div className="cf-empty">
              <Lock size={28} />

              <p>
                No Close Friends writings have been
                shared with you yet.
              </p>
            </div>
          ) : (
            feed.map((journal) => (
              <article
                className="cf-journal"
                key={journal.id}
              >
                <div className="cf-journal-author">
                  <div className="cf-avatar">
                    {getInitials(
                      journal.author_name
                    )}
                  </div>

                  <div>
                    <h3>{journal.author_name}</h3>

                    <span>
                      {new Date(
                        journal.created_at
                      ).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="cf-private-label">
                    <Lock size={14} />
                    Close Friends
                  </div>
                </div>

                <span className="cf-category">
                  {journal.category}
                </span>

                <h2>{journal.title}</h2>

                <p className="cf-content">
                  {journal.content}
                </p>
              </article>
            ))
          )}
        </div>
      )}
    </section>
  );
}

export default CloseFriends;