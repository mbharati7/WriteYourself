
import { Bookmark } from "lucide-react";
import { useJournals } from "../context/JournalContext";
import JournalCard from "../components/JournalCard";
import "./Home.css";

function Bookmarks() {
  const { journals } = useJournals();

  const bookmarkedJournals = journals.filter(
    (journal) =>
      journal.isBookmarked &&
      journal.status === "published" &&
      journal.visibility === "public"
  );

  return (
    <section className="my-journals">

      <header className="feed-header">
        <h1>Bookmarks</h1>
        <p>Keep the words that inspire you.</p>
      </header>

      {bookmarkedJournals.length === 0 ? (

        <div className="empty-feed">

          <Bookmark size={32} />

          <h3>No bookmarks yet</h3>

          <p>
            Save the moments you would love to revisit.
          </p>

        </div>

      ) : (

        bookmarkedJournals.map((journal) => (
          <JournalCard
            key={journal.id}
            journal={journal}
          />
        ))

      )}

    </section>
  );
}

export default Bookmarks;
