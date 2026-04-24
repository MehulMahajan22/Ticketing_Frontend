import Cookies from "js-cookie";
import { create } from "zustand";
import { Agent, UserRole } from "../types";

interface AuthState {
  user: Agent | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  login: (token: string, user: Agent) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  isAdmin: () => boolean;
  isAgent: () => boolean;
}

const storedToken = typeof window !== "undefined" ? Cookies.get("token") : null;
const storedUser = typeof window !== "undefined" ? Cookies.get("user") : null;
const cookieOptions = {
  expires: 7,
  secure: typeof window !== "undefined" && window.location.protocol === "https:",
  sameSite: "lax" as const,
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: storedUser ? JSON.parse(storedUser) : null,
  token: storedToken || null,
  isAuthenticated: Boolean(storedToken),
  loading: false,
  error: null,
  login: (token, user) => {
    Cookies.set("token", token, cookieOptions);
    Cookies.set("user", JSON.stringify(user), cookieOptions);
    set({ user, token, isAuthenticated: true, error: null });
  },
  logout: () => {
    Cookies.remove("token");
    Cookies.remove("user");
    set({ user: null, token: null, isAuthenticated: false, error: null });
  },
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
  isAdmin: () => get().user?.role === UserRole.ADMIN,
  isAgent: () => get().user?.role === UserRole.AGENT,
}));
