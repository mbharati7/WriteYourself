import { useState } from "react";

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
  AlertCircle,
  Menu,
  X,
  ChevronDown
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useJournals } from "../context/JournalContext";
import { useNotifications } from "../context/NotificationContext";

import UserAvatar from "../components/UserAvatar";

import "./MainLayout.css";
import "./NotificationBadge.css";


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

  const { unreadCount } = useNotifications();

  const [isLoggingOut, setIsLoggingOut] =
    useState(false);

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const navigate = useNavigate();

  const notificationCount =
    unreadCount > 99 ? "99+" : unreadCount;


  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }


  async function handleLogout() {

    if (isLoggingOut) return;

    const confirmed = window.confirm(
      "Sign out? Your saved journals, bookmarks and other activity will remain available. Unsaved writing may be lost."
    );

    if (!confirmed) return;

    setIsLoggingOut(true);

    try {

      const success = await logout();

      if (success) {

        closeMobileMenu();

        navigate("/login", {
          replace: true
        });

      }

    } finally {

      setIsLoggingOut(false);

    }

  }


  return (

    <div className="app-shell">

      <header className="top-header">

        <Link
          to="/"
          className="brand"
          onClick={closeMobileMenu}
        >

          <div className="brand-logo">

            <Feather
              size={25}
              strokeWidth={1.8}
            />

          </div>

          <div className="brand-text">

            <h1>WriteYourself</h1>

            <p>Write • Share • Inspire</p>

          </div>

        </Link>


        <div className="header-actions">

          <Link
            to="/notifications"
            className="header-icon notification-header-link"
            aria-label={`Notifications, ${unreadCount} unread`}
            title={`${unreadCount} unread notifications`}
            onClick={closeMobileMenu}
          >

            <Bell size={20} />

            {unreadCount > 0 && (

              <span
                className="notification-header-badge"
                aria-hidden="true"
              >
                {notificationCount}
              </span>

            )}

          </Link>


          <Link
            to="/profile"
            className="profile-pill"
            onClick={closeMobileMenu}
            aria-label="My profile"
          >

            <UserAvatar
              name={user?.name || ""}
              ownerId={user?.id}
              avatarUrl={user?.avatar_url}
              size={42}
              showHobby={false}
            />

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
            disabled={isLoggingOut}
            title={
              isLoggingOut
                ? "Signing out..."
                : "Sign out"
            }
            aria-label="Sign out"
          >

            {isLoggingOut ? (

              <LoaderCircle
                size={19}
                className="logout-spinner"
              />

            ) : (

              <LogOut size={19} />

            )}

          </button>

        </div>

      </header>


      {/* Mobile navigation toggle */}

      <button
        type="button"
        className={`mobile-menu-toggle ${
          mobileMenuOpen ? "menu-open" : ""
        }`}
        onClick={() =>
          setMobileMenuOpen((previous) => !previous)
        }
        aria-expanded={mobileMenuOpen}
        aria-controls="workspace-sidebar"
      >

        <span className="mobile-menu-label">

          {mobileMenuOpen
            ? <X size={20} />
            : <Menu size={20} />}

          {mobileMenuOpen
            ? "Close Menu"
            : "Menu"}

        </span>

        <ChevronDown
          size={18}
          className="mobile-menu-chevron"
          aria-hidden="true"
        />

      </button>


      <div className="app-layout">

        <aside
          id="workspace-sidebar"
          className={`sidebar ${
            mobileMenuOpen ? "sidebar-open" : ""
          }`}
        >

          <div className="sidebar-section">

            <p className="sidebar-label">
              Workspace
            </p>

            <nav
              className="navigation"
              aria-label="Workspace navigation"
            >

              {mainNavigation.map((item) => {

                const Icon = item.icon;

                const isNotificationLink =
                  item.path === "/notifications";

                return (

                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    onClick={closeMobileMenu}
                    aria-label={
                      isNotificationLink
                        ? `Notifications, ${unreadCount} unread`
                        : undefined
                    }
                  >

                    <Icon size={18} />

                    <span>{item.name}</span>

                    {isNotificationLink &&
                      unreadCount > 0 && (

                        <span
                          className="sidebar-notification-count"
                          aria-hidden="true"
                        >
                          {notificationCount}
                        </span>

                    )}

                  </NavLink>

                );

              })}

            </nav>

          </div>


          <div className="sidebar-section">

            <p className="sidebar-label">
              Discover
            </p>

            <nav
              className="navigation"
              aria-label="Discover categories"
            >

              {discoverNavigation.map((item) => {

                const Icon = item.icon;

                return (

                  <Link
                    key={item.category}
                    to={`/?category=${item.category}`}
                    onClick={closeMobileMenu}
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