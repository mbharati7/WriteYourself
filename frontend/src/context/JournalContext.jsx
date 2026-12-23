import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { useAuth } from "./AuthContext";

import {
  createJournal as createJournalAPI,
  getMyJournals,
  getPublicFeed,
  updateJournal as updateJournalAPI,
  deleteJournal as deleteJournalAPI,
} from "../services/journalService";

import {
  getEngagement,
  likeJournal,
  unlikeJournal,
  bookmarkJournal,
  removeBookmark,
} from "../services/socialService";

const JournalContext = createContext(null);

function normalizeJournal(journal) {
  return {
    ...journal,
    userId: journal.user_id,
    authorName: journal.author_name,
    createdAt: journal.created_at,
    updatedAt: journal.updated_at,
  };
}

function prepareJournalData(journal) {
  return {
    title: journal.title,
    content: journal.content,
    category: journal.category,
    visibility: journal.visibility,
    status: journal.status,
  };
}

function normalizeEngagement(item) {
  return {
    likes: item.like_count,
    isLiked: item.is_liked,
    isBookmarked: item.is_bookmarked,
  };
}

function isPublicJournal(journal) {
  return (
    journal.status === "published" &&
    journal.visibility === "public"
  );
}

function sortJournals(journals) {
  return [...journals].sort(
    (a, b) =>
      new Date(b.createdAt) - new Date(a.createdAt)
  );
}

function replaceJournal(journals, updatedJournal) {
  return sortJournals([
    updatedJournal,
    ...journals.filter(
      (journal) => journal.id !== updatedJournal.id
    ),
  ]);
}

export function JournalProvider({ children }) {
  const { token } = useAuth();

  const [data, setData] = useState({
    mine: [],
    feed: [],
  });

  const [engagement, setEngagement] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [reactionPending, setReactionPending] =
    useState({});

  const pendingRequests = useRef(new Set());

  // Load journal and social data from backend.

  useEffect(() => {
    let cancelled = false;

    async function loadJournals() {
      if (!token) {
        setData({ mine: [], feed: [] });
        setEngagement({});
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError("");

      try {
        const [mine, feed, interactions] =
          await Promise.all([
            getMyJournals(token),
            getPublicFeed(token),
            getEngagement(token),
          ]);

        if (cancelled) return;

        setData({
          mine: sortJournals(
            mine.map(normalizeJournal)
          ),
          feed: sortJournals(
            feed.map(normalizeJournal)
          ),
        });

        const engagementMap = Object.fromEntries(
          interactions.map((item) => [
            item.journal_id,
            normalizeEngagement(item),
          ])
        );

        setEngagement(engagementMap);
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error.message || "Unable to load journals."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadJournals();

    return () => {
      cancelled = true;
    };
  }, [token, refreshKey]);

  function reloadJournals() {
    setRefreshKey((previous) => previous + 1);
  }

  // Attach actual interaction data to each journal.

  function attachEngagement(journal) {
    const interaction = isPublicJournal(journal)
      ? engagement[journal.id]
      : null;

    return {
      ...journal,
      likes: interaction?.likes ?? 0,
      isLiked: interaction?.isLiked ?? false,
      isBookmarked:
        interaction?.isBookmarked ?? false,
    };
  }

  const myJournals = data.mine.map(attachEngagement);

  const publicJournals =
    data.feed.map(attachEngagement);

  const journals = sortJournals(
    Array.from(
      new Map(
        [...publicJournals, ...myJournals].map(
          (journal) => [journal.id, journal]
        )
      ).values()
    )
  );

  // Store a created or updated journal.

  function storeJournal(journal) {
    setData((previous) => ({
      mine: replaceJournal(previous.mine, journal),

      feed: isPublicJournal(journal)
        ? replaceJournal(previous.feed, journal)
        : previous.feed.filter(
            (item) => item.id !== journal.id
          ),
    }));

    if (!isPublicJournal(journal)) {
      setEngagement((previous) => {
        const updated = { ...previous };
        delete updated[journal.id];
        return updated;
      });
    }
  }

  // Create journal.

  async function addJournal(journalData) {
    const response = await createJournalAPI(
      prepareJournalData(journalData),
      token
    );

    const journal = normalizeJournal(response);

    storeJournal(journal);

    return journal;
  }

  // Update journal.

  async function updateJournal(
    journalId,
    journalData
  ) {
    const oldJournal = data.mine.find(
      (journal) => journal.id === journalId
    );

    const response = await updateJournalAPI(
      journalId,
      prepareJournalData(journalData),
      token
    );

    const journal = normalizeJournal(response);

    // Restore engagement if a journal becomes public again.

    if (
      isPublicJournal(journal) &&
      (!oldJournal || !isPublicJournal(oldJournal))
    ) {
      try {
        const interactions = await getEngagement(token);

        const interaction = interactions.find(
          (item) => item.journal_id === journalId
        );

        if (interaction) {
          setEngagement((previous) => ({
            ...previous,
            [journalId]:
              normalizeEngagement(interaction),
          }));
        }
      } catch {
        window.alert(
          "Journal saved. Refresh the page to update its interactions."
        );
      }
    }

    storeJournal(journal);

    return journal;
  }

  // Delete journal.

  async function deleteJournal(journalId) {
    await deleteJournalAPI(journalId, token);

    setData((previous) => ({
      mine: previous.mine.filter(
        (journal) => journal.id !== journalId
      ),
      feed: previous.feed.filter(
        (journal) => journal.id !== journalId
      ),
    }));

    setEngagement((previous) => {
      const updated = { ...previous };
      delete updated[journalId];
      return updated;
    });
  }

  // Execute social interactions.

  async function executeReaction(
    journalId,
    request
  ) {
    if (!token) return;

    if (pendingRequests.current.has(journalId)) {
      return;
    }

    pendingRequests.current.add(journalId);

    setReactionPending((previous) => ({
      ...previous,
      [journalId]: true,
    }));

    try {
      const response = await request(
        journalId,
        token
      );

      setEngagement((previous) => ({
        ...previous,
        [journalId]:
          normalizeEngagement(response),
      }));
    } catch (error) {
      window.alert(
        error.status === 401
          ? "Your session has expired. Please sign in again."
          : error.message ||
              "Unable to update interaction."
      );
    } finally {
      pendingRequests.current.delete(journalId);

      setReactionPending((previous) => {
        const updated = { ...previous };
        delete updated[journalId];
        return updated;
      });
    }
  }

  // Like or unlike.

  async function toggleLike(journalId) {
    const isLiked =
      engagement[journalId]?.isLiked ?? false;

    await executeReaction(
      journalId,
      isLiked ? unlikeJournal : likeJournal
    );
  }

  // Bookmark or remove bookmark.

  async function toggleBookmark(journalId) {
    const isBookmarked =
      engagement[journalId]?.isBookmarked ?? false;

    await executeReaction(
      journalId,
      isBookmarked
        ? removeBookmark
        : bookmarkJournal
    );
  }

  return (
    <JournalContext.Provider
      value={{
        journals,
        myJournals,
        publicJournals,
        loading,
        loadError,
        reloadJournals,
        addJournal,
        updateJournal,
        deleteJournal,
        toggleLike,
        toggleBookmark,
        reactionPending,
      }}
    >
      {children}
    </JournalContext.Provider>
  );
}

export function useJournals() {
  const context = useContext(JournalContext);

  if (!context) {
    throw new Error(
      "useJournals must be used inside JournalProvider"
    );
  }

  return context;
}