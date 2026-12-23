import {
  createContext,
  useContext,
  useState,
} from "react";

import {
  loginUser,
  registerUser,
  getCurrentUser,
} from "../services/authService";

import {
  updateProfile as updateProfileAPI,
} from "../services/profileService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);

  const user = session?.user ?? null;
  const token = session?.token ?? null;

  const isAuthenticated = Boolean(user && token);

  async function login(credentials) {
    const response = await loginUser(credentials);

    const accessToken = response.access_token;

    const currentUser = await getCurrentUser(
      accessToken
    );

    setSession({
      user: currentUser,
      token: accessToken,
    });

    return currentUser;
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

    setSession((previous) => {
      if (!previous || previous.token !== token) {
        return previous;
      }

      return {
        ...previous,

        user: {
          ...previous.user,
          ...updatedProfile,
        },
      };
    });

    return updatedProfile;
  }

  function logout() {
    setSession(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        login,
        signup,
        logout,
        updateUserProfile,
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