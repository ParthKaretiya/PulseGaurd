import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export type Role = "normal" | "parent" | "child";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
}

interface AuthContextValue {
  user: AppUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: Role) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const USERS_KEY = "pulseguard_users";
const SESSION_KEY = "pulseguard_session";

function getUsers(): AppUser[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users: AppUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getSession(): { userId: string } | null {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = getSession();
    if (session) {
      const users = getUsers();
      const found = users.find((u) => u.id === session.userId);
      if (found) setUser(found);
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const users = getUsers();
    const found = users.find((u) => u.email === email && u.password === password);
    if (!found) throw new Error("Invalid email or password.");
    setUser(found);
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: found.id }));
  }, []);

  const register = useCallback(async (name: string, email: string, password: string, role: Role) => {
    const users = getUsers();
    if (users.some((u) => u.email === email)) throw new Error("Email already registered.");
    const newUser: AppUser = {
      id: crypto.randomUUID?.() ?? Math.random().toString(36).slice(2),
      name,
      email,
      password,
      role,
    };
    users.push(newUser);
    saveUsers(users);
    setUser(newUser);
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: newUser.id }));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
