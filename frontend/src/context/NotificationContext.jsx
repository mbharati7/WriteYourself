import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { useAuth } from "./AuthContext";

import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead
} from "../services/notificationService";

const NotificationContext = createContext(null);

const PAGE_SIZE = 20;
const PREVIEW_SIZE = 3;


export function NotificationProvider({ children }) {

  const { token } = useAuth();

  const [page, setPage] = useState(0);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [busy, setBusy] = useState(false);

  const [snapshot, setSnapshot] = useState({
    page: -1,
    notifications: [],
    latestNotifications: [],
    unreadCount: 0,
    hasMore: false,
    error: "",
    errorPage: -1
  });


  useEffect(() => {

    if (!token) return;

    let cancelled = false;
    let timer;

    async function loadNotifications() {

      try {

        let data;
        let latest;

        if (page === 0) {

          data = await getNotifications(
            token,
            PAGE_SIZE,
            0
          );

          latest = data;

        } else {

          [data, latest] = await Promise.all([

            getNotifications(
              token,
              PAGE_SIZE,
              page * PAGE_SIZE
            ),

            getNotifications(
              token,
              PREVIEW_SIZE,
              0
            )

          ]);
        }

        if (!cancelled) {

          setSnapshot({
            page,

            notifications: data.notifications,

            latestNotifications:
              latest.notifications.slice(0, PREVIEW_SIZE),

            unreadCount: latest.unread_count,

            hasMore: data.has_more,

            error: "",

            errorPage: -1
          });

        }

      } catch (error) {

        if (!cancelled) {

          setSnapshot(previous => ({
            ...previous,

            error:
              error.message ||
              "Unable to load notifications.",

            errorPage: page
          }));

        }

      } finally {

        if (!cancelled) {

          timer = setTimeout(
            loadNotifications,
            30000
          );

        }
      }
    }

    loadNotifications();

    return () => {

      cancelled = true;

      clearTimeout(timer);

    };

  }, [token, page, refreshKey]);


  function refreshNotifications() {

    setRefreshKey(previous => previous + 1);

  }


  async function markRead(notificationId) {

    setBusy(true);

    try {

      await markNotificationRead(
        notificationId,
        token
      );

      refreshNotifications();

    } finally {

      setBusy(false);

    }
  }


  async function markAllRead() {

    setBusy(true);

    try {

      await markAllNotificationsRead(token);

      refreshNotifications();

    } finally {

      setBusy(false);

    }
  }


  const isCurrentPage = snapshot.page === page;

  const error =
    snapshot.errorPage === page
      ? snapshot.error
      : "";

  const loading = !isCurrentPage && !error;

  const previewLoading =
    snapshot.page === -1 &&
    !snapshot.error;


  return (

    <NotificationContext.Provider

      value={{

        notifications: isCurrentPage
          ? snapshot.notifications
          : [],

        latestNotifications:
          snapshot.latestNotifications,

        previewLoading,

        unreadCount: snapshot.unreadCount,

        loading,

        error,

        busy,

        page,

        setPage,

        hasMore:
          isCurrentPage && snapshot.hasMore,

        refreshNotifications,

        markRead,

        markAllRead

      }}

    >

      {children}

    </NotificationContext.Provider>

  );
}


export function useNotifications() {

  const context = useContext(
    NotificationContext
  );

  if (!context) {

    throw new Error(
      "useNotifications must be used within NotificationProvider"
    );

  }

  return context;
}