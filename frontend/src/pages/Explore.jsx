import { useEffect, useState } from "react";

import {
  Search,
  Users,
  UserPlus,
  UserCheck,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useJournals } from "../context/JournalContext";

import JournalCard from "../components/JournalCard";

import {
  discoverUsers,
  getPublicProfile,
  followUser,
  unfollowUser,
} from "../services/discoveryService";

import "./Explore.css";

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

function Explore() {
  const { token } = useAuth();
  const { publicJournals } = useJournals();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [busy, setBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedUser, setSelectedUser] =
    useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadUsers() {
      if (!token) return;

      setLoading(true);
      setError("");

      try {
        const response = await discoverUsers(
          token,
          query,
          PAGE_SIZE,
          page * PAGE_SIZE
        );

        if (!cancelled) {
          setUsers(response.users);
          setHasMore(response.has_more);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error.message || "Unable to load writers."
          );
          setUsers([]);
          setHasMore(false);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, [token, query, page, refreshKey]);

  function handleSearch(event) {
    event.preventDefault();

    setQuery(search.trim());
    setPage(0);
    setSelectedUser(null);
    setRefreshKey((previous) => previous + 1);
  }

  async function handleFollow(writer) {
    setBusy(true);
    setError("");

    try {
      const updatedUser = writer.is_following
        ? await unfollowUser(writer.id, token)
        : await followUser(writer.id, token);

      setUsers((previous) =>
        previous.map((user) =>
          user.id === updatedUser.id
            ? updatedUser
            : user
        )
      );

      setSelectedUser((previous) =>
        previous?.id === updatedUser.id
          ? updatedUser
          : previous
      );
    } catch (error) {
      setError(
        error.message || "Unable to update following."
      );
    } finally {
      setBusy(false);
    }
  }

  async function viewProfile(userId) {
    setBusy(true);
    setError("");

    try {
      const profile = await getPublicProfile(
        userId,
        token
      );

      setSelectedUser(profile);

      setUsers((previous) =>
        previous.map((user) =>
          user.id === profile.id ? profile : user
        )
      );
    } catch (error) {
      setError(
        error.message || "Unable to load profile."
      );
    } finally {
      setBusy(false);
    }
  }

  const writerJournals = selectedUser
    ? publicJournals.filter(
        (journal) =>
          journal.userId === selectedUser.id &&
          journal.visibility === "public" &&
          journal.status === "published"
      )
    : [];

  function renderFollowButton(writer) {
    return (
      <button
        type="button"
        disabled={busy}
        className={
          writer.is_following
            ? "explore-follow-btn following"
            : "explore-follow-btn"
        }
        onClick={() => handleFollow(writer)}
      >
        {writer.is_following ? (
          <>
            <UserCheck size={17} />
            Following
          </>
        ) : (
          <>
            <UserPlus size={17} />
            Follow
          </>
        )}
      </button>
    );
  }

  return (
    <section className="wy-explore">
      {error && (
        <div className="explore-error" role="alert">
          {error}
        </div>
      )}

      {selectedUser ? (
        <>
          <button
            type="button"
            className="explore-back-btn"
            disabled={busy}
            onClick={() => {
              setSelectedUser(null);
              setError("");
            }}
          >
            <ArrowLeft size={18} />
            Back to Explore
          </button>

          <div className="explore-profile">
            <div className="explore-profile-cover" />

            <div className="explore-profile-body">
              <div className="explore-avatar large">
                {getInitials(selectedUser.name)}
              </div>

              <div className="explore-profile-heading">
                <h1>{selectedUser.name}</h1>

                {renderFollowButton(selectedUser)}
              </div>

              <p>
                {selectedUser.bio ||
                  "A writer in the WriteYourself community."}
              </p>

              <div className="explore-stats">
                <span>
                  <strong>
                    {selectedUser.followers_count}
                  </strong>{" "}
                  Followers
                </span>

                <span>
                  <strong>
                    {selectedUser.following_count}
                  </strong>{" "}
                  Following
                </span>

                <span>
                  <strong>
                    {writerJournals.length}
                  </strong>{" "}
                  Public writings
                </span>
              </div>
            </div>
          </div>

          <h2 className="explore-section-title">
            Public writings
          </h2>

          {writerJournals.length === 0 ? (
            <div className="explore-empty">
              No public journals published yet.
            </div>
          ) : (
            <div className="explore-journal-list">
              {writerJournals.map((journal) => (
                <JournalCard
                  key={journal.id}
                  journal={journal}
                />
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <header className="explore-header">
            <div className="explore-eyebrow">
              <Users size={16} />
              WriteYourself Community
            </div>

            <h1>Explore</h1>

            <p>
              Discover new voices, meaningful stories,
              and people who love expressing themselves.
            </p>
          </header>

          <form
            className="explore-search"
            onSubmit={handleSearch}
          >
            <Search size={21} />

            <input
              type="search"
              aria-label="Search writers by name"
              placeholder="Search writers by name..."
              maxLength={100}
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              disabled={busy}
            />

            <button
              type="submit"
              disabled={loading || busy}
            >
              Search
            </button>
          </form>

          <div className="explore-results-heading">
            <h2>
              {query
                ? `Results for "${query}"`
                : "Discover writers"}
            </h2>

            <span>Connect with the community</span>
          </div>

          {loading ? (
            <div
              className="explore-empty"
              role="status"
            >
              Discovering writers...
            </div>
          ) : users.length === 0 ? (
            <div className="explore-empty">
              <Users size={36} />

              <h3>
                {error
                  ? "Unable to load writers"
                  : "No writers found"}
              </h3>

              <p>
                {error
                  ? "Please try again."
                  : "Try searching for another name."}
              </p>

              {error && (
                <button
                  className="explore-follow-btn"
                  onClick={() =>
                    setRefreshKey((key) => key + 1)
                  }
                >
                  Retry
                </button>
              )}
            </div>
          ) : (
            <div className="explore-grid">
              {users.map((writer) => (
                <article
                  className="explore-writer-card"
                  key={writer.id}
                >
                  <div className="explore-writer-top">
                    <div className="explore-avatar">
                      {getInitials(writer.name)}
                    </div>

                    <div className="explore-writer-info">
                      <h3>{writer.name}</h3>

                      <p>
                        {writer.bio ||
                          "Write. Share. Inspire."}
                      </p>
                    </div>
                  </div>

                  <div className="explore-stats">
                    <span>
                      <strong>
                        {writer.followers_count}
                      </strong>{" "}
                      Followers
                    </span>

                    <span>
                      <strong>
                        {writer.following_count}
                      </strong>{" "}
                      Following
                    </span>
                  </div>

                  <div className="explore-card-actions">
                    <button
                      type="button"
                      className="explore-view-btn"
                      disabled={busy}
                      onClick={() =>
                        viewProfile(writer.id)
                      }
                    >
                      View profile
                    </button>

                    {renderFollowButton(writer)}
                  </div>
                </article>
              ))}
            </div>
          )}

          {!loading && (page > 0 || hasMore) && (
            <div className="explore-pagination">
              <button
                type="button"
                disabled={page === 0 || busy}
                onClick={() =>
                  setPage((previous) => previous - 1)
                }
              >
                <ChevronLeft size={18} />
                Previous
              </button>

              <span>Page {page + 1}</span>

              <button
                type="button"
                disabled={!hasMore || busy}
                onClick={() =>
                  setPage((previous) => previous + 1)
                }
              >
                Next
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default Explore;