import React, { createContext, useContext, useMemo, useState } from "react";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
};

type AuthState = {
  token: string | null;
  user: AuthUser | null;
  setSession: (s: { token: string; user: AuthUser }) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

const LS_KEY = "civiceye.session.v1";

function loadSession(): { token: string; user: AuthUser } | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveSession(s: { token: string; user: AuthUser } | null) {
  if (!s) {
    localStorage.removeItem(LS_KEY);
    return;
  }
  localStorage.setItem(LS_KEY, JSON.stringify(s));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const initial = typeof window !== "undefined" ? loadSession() : null;
  const [token, setToken] = useState<string | null>(initial?.token ?? null);
  const [user, setUser] = useState<AuthUser | null>(initial?.user ?? null);

  const value = useMemo<AuthState>(
    () => ({
      token,
      user,
      setSession: (s) => {
        setToken(s.token);
        setUser(s.user);
        saveSession(s);
      },
      logout: () => {
        setToken(null);
        setUser(null);
        saveSession(null);
      },
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

