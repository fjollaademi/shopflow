"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { API_URL } from "./api";

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const STORAGE_KEY = "shopflow-auth";

async function authRequest(path: string, body: object) {
  const res = await fetch(`${API_URL}/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    const e = data.error;
    throw new Error(
      typeof e === "string" ? e : "Të dhëna të pavlefshme (emri 2+, fjalëkalimi 8+ karaktere)"
    );
  }
  return data as { token: string; user: User };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const { token, user } = JSON.parse(saved);
        setToken(token);
        setUser(user);
      }
    } catch {
      // storage bosh ose i prishur
    }
    setLoading(false);
  }, []);

  function save(data: { token: string; user: User }) {
    setToken(data.token);
    setUser(data.user);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {}
  }

  async function login(email: string, password: string) {
    save(await authRequest("login", { email, password }));
  }

  async function register(name: string, email: string, password: string) {
    save(await authRequest("register", { name, email, password }));
  }

  function logout() {
    setToken(null);
    setUser(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth duhet përdorur brenda AuthProvider");
  return ctx;
}
