
import { useState } from "react";
import { BookOpen } from "lucide-react";

import { useJournals } from "../context/JournalContext";
import JournalCard from "../components/JournalCard";
import JournalComposer from "../components/JournalComposer";

import "./Home.css";
import "./HomeEnhancements.css";

function MyJournals() {
  const {
    myJournals,
    deleteJournal,
    updateJournal
  } = useJournals();

  const [filter, setFilter] = useState("all");

  const [editingJournal, setEditingJournal] =
    useState(null);

  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const filteredJournals = myJournals.filter(
    (journal) =>
      filter === "all" ||
      journal.status === filter
  );

  async function handleDelete(id) {
    if (deleting) return;

    const confirmed = window.confirm(
      "Delete this journal permanently?"
    );

    if (!confirmed) return;

    setError("");
    setDeleting(true);

    try {
      await deleteJournal(id);

      if (editingJournal?.id === id) {
        setEditingJournal(null);
      }

    } catch (err) {
      setError(err.message);

    } finally {
      setDeleting(false);
    }
  }

  function handleEdit(journal) {
    setEditingJournal(journal);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  async function handleUpdate(updatedData) {
    await updateJournal(
      editingJournal.id,
      updatedData
    );

    setEditingJournal(null);
  }

  return (
    <section className="my-journals">

      <header className="feed-header">
        <h1>My Journals</h1>

        <p>
          Your thoughts, memories and unfinished stories.
        </p>
      </header>

      {error && (
        <div className="composer-error" role="alert">
          {error}
        </div>
      )}

      {editingJournal && (
        <div className="editing-section">

          <JournalComposer
            key={editingJournal.id}
            initialJournal={editingJournal}
            onSave={handleUpdate}
            onCancel={() =>
              setEditingJournal(null)
            }
          />

        </div>
      )}

      <div className="journal-filters">

        {["all", "published", "draft"].map((item) => (
          <button
            key={item}
            className={
              filter === item ? "active" : ""
            }
            onClick={() => setFilter(item)}
          >
            {item === "all"
              ? "All Journals"
              : item === "draft"
                ? "Drafts"
                : "Published"}
          </button>
        ))}

      </div>

      {filteredJournals.length === 0 ? (

        <div className="empty-feed">

          <BookOpen size={32} />

          <h3>No journals found</h3>

          <p>Your writing will appear here.</p>

        </div>

      ) : (

        filteredJournals.map((journal) => (
          <JournalCard
            key={journal.id}
            journal={journal}
            onDelete={
              editingJournal || deleting
                ? undefined
                : handleDelete
            }
            onEdit={
              editingJournal || deleting
                ? undefined
                : handleEdit
            }
          />
        ))

      )}

    </section>
  );
}

export default MyJournals;
