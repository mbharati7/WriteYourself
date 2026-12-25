import {
  useSearchParams,
  Link
} from "react-router-dom";

import {
  BookOpen,
  TrendingUp,
  Bell,
  Quote,
  Compass,
  Heart,
  UserPlus,
  ArrowRight
} from "lucide-react";

import {
  useJournals
} from "../context/JournalContext";

import {
  useNotifications
} from "../context/NotificationContext";

import JournalComposer from "../components/JournalComposer";
import JournalCard from "../components/JournalCard";

import "./Home.css";
import "./HomeEnhancements.css";
import "./HomeNotifications.css";


const categories = [
  "All",
  "Journal",
  "Shayari",
  "Poetry",
  "Music",
  "Movies",
  "Stories"
];


function formatNotificationDate(date) {

  return new Date(date).toLocaleString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit"
    }
  );
}


function Home() {

  const { journals, addJournal } =
    useJournals();

  const {
    latestNotifications,
    unreadCount,
    previewLoading,
    error: notificationError
  } = useNotifications();


  const [searchParams, setSearchParams] =
    useSearchParams();

  const requestedCategory =
    searchParams.get("category") || "All";

  const selectedCategory = categories.includes(
    requestedCategory
  )
    ? requestedCategory
    : "All";


  function selectCategory(category) {

    if (category === "All") {

      setSearchParams({});

    } else {

      setSearchParams({ category });

    }
  }


  // Only published public journals

  const publicJournals = journals.filter(
    (journal) =>
      journal.status === "published" &&
      journal.visibility === "public"
  );


  // Category filtering

  const filteredJournals = publicJournals.filter(
    (journal) =>
      selectedCategory === "All" ||
      journal.category === selectedCategory
  );


  // Three most-liked journals

  const topPicks = [...publicJournals]
    .filter((journal) => journal.likes > 0)
    .sort((a, b) => b.likes - a.likes)
    .slice(0, 3);


  return (

    <div className="home-layout">

      {/* Main writing and feed section */}

      <section className="feed-section">

        <header className="feed-header">

          <div className="welcome-label">
            YOUR CREATIVE SPACE
          </div>

          <h1>Home Feed</h1>

          <p>
            A space to express, connect and inspire.
          </p>

        </header>


        <JournalComposer onSave={addJournal} />


        {/* Community feed heading */}

        <div className="community-heading">

          <h2 className="feed-title">

            <Compass size={21} />

            {selectedCategory === "All"
              ? "Community Moments"
              : selectedCategory}

          </h2>

          <span className="feed-count">

            {filteredJournals.length} moments

          </span>

        </div>


        {/* Category navigation */}

        <div className="feed-categories">

          {categories.map((category) => (

            <button

              key={category}

              className={`category-button ${
                selectedCategory === category
                  ? "active"
                  : ""
              }`}

              onClick={() =>
                selectCategory(category)
              }

              aria-pressed={
                selectedCategory === category
              }

            >

              {category}

            </button>

          ))}

        </div>


        {/* Display journals */}

        {filteredJournals.length === 0 ? (

          <div className="empty-feed">

            <BookOpen size={32} />

            <h3>

              {selectedCategory === "All"
                ? "No public moments yet"
                : `No ${selectedCategory} moments yet`}

            </h3>

            <p>
              Every story begins with a thought.
            </p>

          </div>

        ) : (

          filteredJournals.map((journal) => (

            <JournalCard
              key={journal.id}
              journal={journal}
            />

          ))

        )}

      </section>


      {/* Right discovery sidebar */}

      <aside className="discover-section">

        {/* Top Picks */}

        <div className="discover-card">

          <h3>
            <TrendingUp size={19} />
            Top Picks
          </h3>

          <p className="discover-subtitle">
            Celebrating community favourites.
          </p>


          {topPicks.length === 0 ? (

            <p>
              Popular community writings will appear here.
            </p>

          ) : (

            topPicks.map((journal, index) => (

              <div
                className="top-pick"
                key={journal.id}
              >

                <span className="pick-rank">

                  {String(index + 1).padStart(2, "0")}

                </span>

                <div>

                  <h4>
                    {journal.title || "Untitled moment"}
                  </h4>

                  <small>

                    {journal.category} · {journal.likes}{" "}

                    {journal.likes === 1
                      ? "like"
                      : "likes"}

                  </small>

                </div>

              </div>

            ))

          )}

        </div>


        {/* Live notifications preview */}

        <div className="discover-card home-notification-card">

          <div className="home-notification-heading">

            <h3>
              <Bell size={18} />
              Notifications
            </h3>

            {unreadCount > 0 && (

              <span className="home-unread-count">

                {unreadCount > 99
                  ? "99+"
                  : unreadCount} unread

              </span>

            )}

          </div>


          {previewLoading ? (

            <p className="home-notification-empty">
              Loading notifications...
            </p>

          ) : notificationError ? (

            <p className="home-notification-empty">
              Unable to load the latest activity.
            </p>

          ) : latestNotifications.length === 0 ? (

            <div className="home-notification-empty">

              <Bell size={26} />

              <p>
                No notifications yet.
              </p>

              <small>
                New likes and followers will appear here.
              </small>

            </div>

          ) : (

            <div className="home-notification-list">

              {latestNotifications.map((notification) => (

                <Link

                  key={notification.id}

                  to="/notifications"

                  className={`home-notification-item ${
                    notification.is_read
                      ? ""
                      : "home-notification-unread"
                  }`}

                >

                  <div
                    className={`home-notification-icon ${
                      notification.kind === "like"
                        ? "home-notification-like"
                        : "home-notification-follow"
                    }`}
                  >

                    {notification.kind === "like" ? (

                      <Heart size={16} />

                    ) : (

                      <UserPlus size={16} />

                    )}

                  </div>


                  <div className="home-notification-content">

                    <p>

                      <strong>
                        {notification.actor_name}
                      </strong>

                      {notification.kind === "like"
                        ? " liked your journal."
                        : " started following you."}

                    </p>


                    {notification.kind === "like" &&
                      notification.journal_title && (

                        <span className="home-notification-title">

                          {notification.journal_title}

                        </span>

                    )}


                    <time>

                      {formatNotificationDate(
                        notification.created_at
                      )}

                    </time>

                  </div>


                  {!notification.is_read && (

                    <span
                      className="home-unread-dot"
                      aria-label="Unread"
                    />

                  )}

                </Link>

              ))}

            </div>

          )}


          <Link
            to="/notifications"
            className="view-notifications home-view-notifications"
          >

            View all notifications

            <ArrowRight size={15} />

          </Link>

        </div>


        {/* Writing reminder */}

        <div className="discover-card">

          <h3>
            <Quote size={19} />
            A little reminder
          </h3>

          <p>
            Your words don't have to be perfect.
            They just have to be yours.
          </p>

        </div>

      </aside>

    </div>

  );
}

export default Home;