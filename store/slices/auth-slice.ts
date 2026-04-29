import type { StateCreator } from "zustand";
import {
  ApiError,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
  restoreSession as restoreSessionRequest,
} from "@/lib/api";
import type { User } from "../types";
import type { StoreState } from "../index";

export type AuthStatus =
  | "idle"
  | "loading"
  | "authenticated"
  | "unauthenticated";

export interface AuthSlice {
  user: User | null;
  authStatus: AuthStatus;
  hasHydrated: boolean;
  hasRestoredSession: boolean;
  setHasHydrated: (value: boolean) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
  setUser: (user: User | null) => void;
}

export const createAuthSlice: StateCreator<StoreState, [], [], AuthSlice> = (
  set,
  get,
) => ({
  user: null,
  authStatus: "idle",
  hasHydrated: false,
  hasRestoredSession: false,

  setHasHydrated(value: boolean) {
    set({ hasHydrated: value });
  },

  async login(email: string, password: string) {
    set({ authStatus: "loading" });
    try {
      const response = await loginRequest(email, password);
      set({
        user: response.user,
        authStatus: "authenticated",
        hasRestoredSession: true,
      });
    } catch (error) {
      set({
        user: null,
        authStatus: "unauthenticated",
        hasRestoredSession: true,
      });
      throw error;
    }
  },

  async register(name: string, email: string, password: string) {
    set({ authStatus: "loading" });
    try {
      const response = await registerRequest(name, email, password);
      set({
        user: response.user,
        authStatus: "authenticated",
        hasRestoredSession: true,
      });
    } catch (error) {
      set({
        user: null,
        authStatus: "unauthenticated",
        hasRestoredSession: true,
      });
      throw error;
    }
  },

  async logout() {
    try {
      await logoutRequest();
    } finally {
      set({
        user: null,
        authStatus: "unauthenticated",
        hasRestoredSession: true,
        portfolio: [],
        stocks: [],
        recentTrades: [],
      });
    }
  },

  async restoreSession() {
    if (get().hasRestoredSession) return;

    set({ authStatus: "loading" });

    try {
      const response = await restoreSessionRequest();
      set({
        user: response.user,
        authStatus: "authenticated",
        hasRestoredSession: true,
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        set({
          user: null,
          authStatus: "unauthenticated",
          hasRestoredSession: true,
        });
        return;
      }
      set({
        user: null,
        authStatus: "unauthenticated",
        hasRestoredSession: true,
      });
      throw error;
    }
  },

  setUser(user: User | null) {
    set({ user });
  },
});
