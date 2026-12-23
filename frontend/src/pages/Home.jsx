
import { useSearchParams, Link } from "react-router-dom";

import {
  BookOpen,
  TrendingUp,
  Bell,
  Quote,
  Compass
} from "lucide-react";

import { useJournals } from "../context/JournalContext";

import JournalComposer from "../components/JournalComposer";
import JournalCard from "../components/JournalCard";

import "./Home.css";
import "./HomeEnhancements.css";

const categories = [
  "All",
  "Journal",
  "Shayari",
  "Poetry",
  "Music",
  "Movies",
  "Stories"
];

function Home() {
  const { journals, addJournal } = useJournals();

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
              onClick={() => selectCategory(category)}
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

                  <h4>{journal.title}</h4>

                  <small>
                    {journal.category} · {journal.likes} likes
                  </small>

                </div>

              </div>
            ))

          )}

        </div>

        {/* Notifications preview */}

        <div className="discover-card">

          <h3>
            <Bell size={18} />
            Notifications
          </h3>

          <p>
            Likes and bookmarks from your community
            will appear here once accounts are connected.
          </p>

          <Link
            to="/notifications"
            className="view-notifications"
          >
            View notifications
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
