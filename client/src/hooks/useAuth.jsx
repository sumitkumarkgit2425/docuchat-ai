/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [authStatus, setAuthStatus] = useState("checking");

  useEffect(() => {
    const hydrate = async () => {
      const savedToken = localStorage.getItem("token");
      if (savedToken) {
        try {
          const response = await api.get("/auth/me");
          setToken(savedToken);
          setUser(response.data.user);
          localStorage.setItem("user", JSON.stringify(response.data.user));
        } catch {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
        }
      }
      setAuthStatus("ready");
    };
    hydrate();
  }, []);

  useEffect(() => {
    const clearExpiredSession = () => {
      sessionStorage.removeItem("activeDocument");
      setToken(null);
      setUser(null);
      setAuthStatus("ready");
    };
    window.addEventListener("auth:expired", clearExpiredSession);
    return () => window.removeEventListener("auth:expired", clearExpiredSession);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post("/auth/login", { email, password });
      const { token: receivedToken, user: receivedUser } = response.data;

      localStorage.setItem("token", receivedToken);
      localStorage.setItem("user", JSON.stringify(receivedUser));

      setToken(receivedToken);
      setUser(receivedUser);
      setAuthStatus("ready");

      return response.data;
    } finally {
      // no-op: loading state is reserved for initial auth hydration
    }
  };

  const signup = async (name, email, password) => {
    try {
      const response = await api.post("/auth/register", { name, email, password });
      const { token: receivedToken, user: receivedUser } = response.data;

      localStorage.setItem("token", receivedToken);
      localStorage.setItem("user", JSON.stringify(receivedUser));

      setToken(receivedToken);
      setUser(receivedUser);
      setAuthStatus("ready");

      return response.data;
    } finally {
      // no-op: loading state is reserved for initial auth hydration
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("activeDocument");
    setToken(null);
    setUser(null);
    setAuthStatus("ready");
  };

  const value = {
    user,
    token,
    loading: authStatus === "checking",
    authStatus,
    login,
    signup,
    logout,
    isAuthenticated: authStatus === "ready" && !!token
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
