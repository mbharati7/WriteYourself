import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore
} from "react";

import {
  loginUser,
  registerUser,
  restoreUserSession,
  logoutUser
} from "../services/authService";

import {
  getSession,
  subscribeToSession,
  mergeSessionUser
} from "../services/api";

import {
  updateProfile as updateProfileAPI
} from "../services/profileService";

const AuthContext = createContext(null);


export function AuthProvider({ children }) {

  const session = useSyncExternalStore(
    subscribeToSession,
    getSession
  );

  const [isInitializing, setIsInitializing] =
    useState(true);

  const [initializationError, setInitializationError] =
    useState("");

  const [retryKey, setRetryKey] =
    useState(0);

  const user = session?.user ?? null;

  const token = session?.token ?? null;

  const isAuthenticated = Boolean(
    user && token
  );


  useEffect(() => {

    let active = true;

    async function initializeSession() {

      try {

        await restoreUserSession();

      } catch (error) {

        if (active) {

          setInitializationError(
            error.message
          );

        }

      } finally {

        if (active) {

          setIsInitializing(false);

        }

      }

    }

    initializeSession();

    return () => {
      active = false;
    };

  }, [retryKey]);


  async function login(credentials) {

    const response = await loginUser(
      credentials
    );

    return response.user;

  }


  async function signup(userData) {

    return await registerUser(userData);

  }


  async function updateUserProfile(profileData) {

    if (!token) {

      throw new Error(
        "Please sign in to update your profile."
      );

    }

    const updatedProfile = await updateProfileAPI(
      profileData,
      token
    );

    mergeSessionUser(
      updatedProfile,
      token
    );

    return updatedProfile;

  }


  function updateUserAvatar(avatarUrl) {

    const activeSession = getSession();

    if (
      !activeSession?.token ||
      activeSession.user?.id !== user?.id
    ) {

      return false;

    }

    mergeSessionUser(

      {
        avatar_url: avatarUrl
      },

      activeSession.token

    );

    return true;

  }


  async function logout() {

    try {

      await logoutUser();

      return true;

    } catch (error) {

      window.alert(
        `Unable to log out. ${error.message}`
      );

      return false;

    }

  }


  function retryInitialization() {

    setInitializationError("");

    setIsInitializing(true);

    setRetryKey(
      previous => previous + 1
    );

  }


  if (isInitializing) {

    return (

      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "#f5effc",
          color: "#65469b"
        }}
      >

        <h2>WriteYourself</h2>

        <p>Restoring your session...</p>

      </div>

    );

  }


  if (initializationError) {

    return (

      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "24px",
          background: "#f5effc",
          color: "#65469b"
        }}
      >

        <h2>Unable to connect</h2>

        <p>{initializationError}</p>

        <button
          onClick={retryInitialization}
          style={{
            padding: "10px 24px",
            marginTop: "15px",
            background: "#7853b0",
            color: "#ffffff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer"
          }}
        >

          Retry

        </button>

      </div>

    );

  }


  return (

    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isInitializing,
        login,
        signup,
        logout,
        updateUserProfile,
        updateUserAvatar
      }}
    >

      {children}

    </AuthContext.Provider>

  );

}


export function useAuth() {

  const context = useContext(AuthContext);

  if (!context) {

    throw new Error(
      "useAuth must be used within AuthProvider"
    );

  }

  return context;

}