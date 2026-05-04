import React, { createContext, useContext, useState, useEffect } from "react";
import { clearSessionTokens, setSessionTokens } from "../utils/authSession";

const AuthContext = createContext();

const readStoredAuth = () => {
  try {
    const storedUser = JSON.parse(localStorage.getItem("gardenUser") || "null");
    return {
      user: storedUser,
      accessToken: localStorage.getItem("accessToken") || "",
      refreshToken: localStorage.getItem("refreshToken") || "",
    };
  } catch {
    return {
      user: null,
      accessToken: "",
      refreshToken: "",
    };
  }
};

export const AuthProvider = ({ children }) => {
  const storedAuth = readStoredAuth();
  const [currentUser, setCurrentUser] = useState(storedAuth.user);
  const [accessToken, setAccessToken] = useState(storedAuth.accessToken);
  const [refreshToken, setRefreshToken] = useState(storedAuth.refreshToken);
  const isAuthenticated = Boolean(currentUser && accessToken);

  useEffect(() => {
    // Rehydrate state from localStorage when the app mounts.
    const nextAuth = readStoredAuth();
    if (!currentUser && nextAuth.user) {
      setCurrentUser(nextAuth.user);
    }
    if (!accessToken && nextAuth.accessToken) {
      setAccessToken(nextAuth.accessToken);
    }
    if (!refreshToken && nextAuth.refreshToken) {
      setRefreshToken(nextAuth.refreshToken);
    }
  }, []);

  const login = (userData, tokens = {}) => {
    setCurrentUser(userData);
    setAccessToken(tokens.accessToken || "");
    setRefreshToken(tokens.refreshToken || "");
    setSessionTokens(tokens);

    // Persist tokens to localStorage for apiFetch compatibility
    try {
      localStorage.setItem("accessToken", tokens.accessToken || "");
      localStorage.setItem("refreshToken", tokens.refreshToken || "");
      localStorage.setItem("gardenUser", JSON.stringify(userData || {}));
    } catch (err) {
      console.warn("Could not persist data to localStorage", err);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setAccessToken("");
    setRefreshToken("");
    clearSessionTokens();

    try {
      localStorage.removeItem("gardenUser");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
    } catch (err) {
      console.warn("Could not clear data from localStorage", err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        accessToken,
        refreshToken,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);