import {
  Routes,
  Route,
  Navigate,
  NavLink,
  Outlet
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import {
  NotificationProvider
} from "./context/NotificationContext";

import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import MyJournals from "./pages/MyJournals";
import Bookmarks from "./pages/Bookmarks";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Profile from "./pages/ProfilePage";
import Explore from "./pages/Explore";
import CloseFriends from "./pages/CloseFriends";
import Notifications from "./pages/Notifications";

function CommunityLayout() {
  return (
    <>
      <nav
        className="community-nav"
        aria-label="Community navigation"
      >
        <NavLink to="/explore" end>
          Explore Writers
        </NavLink>

        <NavLink to="/explore/close-friends">
          Close Friends
        </NavLink>
      </nav>

      <Outlet />
    </>
  );
}

function AuthenticatedLayout() {
  const { user } = useAuth();

  return (
    <NotificationProvider key={user?.id}>
      <MainLayout />
    </NotificationProvider>
  );
}

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>

      <Route
        path="/login"
        element={
          isAuthenticated
            ? <Navigate to="/" replace />
            : <Login />
        }
      />

      <Route
        path="/signup"
        element={
          isAuthenticated
            ? <Navigate to="/" replace />
            : <Signup />
        }
      />

      <Route element={<ProtectedRoute />}>

        <Route element={<AuthenticatedLayout />}>

          <Route path="/" element={<Home />} />

          <Route
            path="/journals"
            element={<MyJournals />}
          />

          <Route
            path="/bookmarks"
            element={<Bookmarks />}
          />

          <Route
            path="/notifications"
            element={<Notifications />}
          />

          <Route
            path="/profile"
            element={<Profile />}
          />

          <Route
            path="/explore"
            element={<CommunityLayout />}
          >
            <Route index element={<Explore />} />

            <Route
              path="close-friends"
              element={<CloseFriends />}
            />

          </Route>

          <Route
            path="/close-friends"
            element={
              <Navigate
                to="/explore/close-friends"
                replace
              />
            }
          />

        </Route>

      </Route>

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default App;