import { createContext, useContext, useState } from "react";
import * as authApi from "../api/auth";
import { getToken, getUser, setAuth, clearAuth } from "../api/authStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getToken());
  const [user, setUser] = useState(() => getUser());

  function applySession(data) {
    setAuth(data);
    setToken(data.token);
    setUser(data.user);
  }

  async function login(credentials) {
    const data = await authApi.login(credentials);
    applySession(data);
    return data;
  }

  async function signup(payload) {
    const data = await authApi.signup(payload);
    applySession(data);
    return data;
  }

  function logout() {
    clearAuth();
    setToken(null);
    setUser(null);
  }

  const value = { user, token, isAuthenticated: !!token, login, signup, logout, setSession: applySession };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
