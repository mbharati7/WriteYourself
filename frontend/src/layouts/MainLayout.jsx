
import {
  NavLink,
  Link,
  Outlet,
  useNavigate
} from "react-router-dom";

import {
  House,
  BookOpen,
  Bookmark,
  Bell,
  UserRound,
  Feather,
  PenLine,
  Quote,
  Music2,
  Film,
  BookOpenText,
  Sparkles,
  Compass,
  LogOut,
  LoaderCircle,
  AlertCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useJournals } from "../context/JournalContext";

import "./MainLayout.css";

const mainNavigation = [
  { name: "Home Feed", path: "/", icon: House },
  { name: "My Journals", path: "/journals", icon: BookOpen },
  { name: "Bookmarks", path: "/bookmarks", icon: Bookmark },
  { name: "Notifications", path: "/notifications", icon: Bell },
  { name: "Profile", path: "/profile", icon: UserRound },
  { name: "Explore", path: "/explore", icon: Compass }
];

const discoverNavigation = [
  { name: "Journal Entries", category: "Journal", icon: PenLine },
  { name: "Shayari", category: "Shayari", icon: Quote },
  { name: "Poetry", category: "Poetry", icon: Feather },
  { name: "Music Picks", category: "Music", icon: Music2 },
  { name: "Movies", category: "Movies", icon: Film },
  { name: "Short Stories", category: "Stories", icon: BookOpenText }
];

function MainLayout() {
  const { user, logout } = useAuth();

  const {
    loading,
    loadError,
    reloadJournals
  } = useJournals();

  const navigate = useNavigate();

  function handleLogout() {
    const confirmed = window.confirm(
      "Sign out? Saved journals will remain available. Unsaved writing and temporary social interactions may be lost."
    );

    if (!confirmed) return;

    logout();

    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">

      <header className="top-header">

        <Link to="/" className="brand">

          <div className="brand-logo">
            <Feather size={25} strokeWidth={1.8} />
          </div>

          <div className="brand-text">
            <h1>WriteYourself</h1>
            <p>Write • Share • Inspire</p>
          </div>

        </Link>

        <div className="header-actions">

          <Link
            to="/notifications"
            className="header-icon"
            aria-label="Notifications"
          >
            <Bell size={20} />
          </Link>

          <Link to="/profile" className="profile-pill">

            <div className="profile-avatar">
              {user?.name
                ? user.name.charAt(0).toUpperCase()
                : <UserRound size={19} />}
            </div>

            <div
              className="profile-details"
              style={{
                maxWidth: "140px",
                minWidth: 0
              }}
            >
              <strong
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap"
                }}
              >
                {user?.name || "My Profile"}
              </strong>

              <span>Creator space</span>
            </div>

          </Link>

          <button
            type="button"
            className="header-icon"
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={19} />
          </button>

        </div>

      </header>

      <div className="app-layout">

        <aside className="sidebar">

          <div className="sidebar-section">

            <p className="sidebar-label">
              Workspace
            </p>

            <nav className="navigation">

              {mainNavigation.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}

            </nav>

          </div>

          <div className="sidebar-section">

            <p className="sidebar-label">
              Discover
            </p>

            <nav className="navigation">

              {discoverNavigation.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.category}
                    to={`/?category=${item.category}`}
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}

            </nav>

          </div>

          <div className="sidebar-footer">

            <Sparkles size={20} />

            <h4>Your words matter.</h4>

            <p>
              Write freely. Share thoughtfully.
              Inspire someone today.
            </p>

          </div>

        </aside>

        <main className="main-content">

          {loading ? (

            <div
              className="empty-feed"
              role="status"
            >
              <LoaderCircle size={32} />
              <h3>Loading your journals...</h3>
            </div>

          ) : loadError ? (

            <div
              className="empty-feed"
              role="alert"
            >
              <AlertCircle size={32} />

              <h3>Unable to load journals</h3>

              <p>{loadError}</p>

              <p>
                If your session has expired,
                sign out and sign in again.
              </p>

              <button
                className="edit-button"
                style={{ margin: "18px auto 0" }}
                onClick={reloadJournals}
              >
                Try again
              </button>

            </div>

          ) : (

            <Outlet />

          )}

        </main>

      </div>

    </div>
  );
}

export default MainLayout;
