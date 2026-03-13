"use client";

import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import { getUserProfile } from "@/lib/services/auth-service";
import type { AuthUser, UserProfile } from "@/lib/types";

interface AuthStore {
  user: AuthUser | null;
  loading: boolean;
  init: () => void;
  setUser: (user: AuthUser | null) => void;
  refreshProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  loading: true,

  init: () => {
    const supabase = createClient();

    // Get initial session
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (user) {
        const profile = await getUserProfile(user.id);
        set({
          user: { id: user.id, email: user.email ?? "", profile },
          loading: false,
        });
      } else {
        set({ user: null, loading: false });
      }
    });

    // Listen for auth changes
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const profile = await getUserProfile(session.user.id);
        set({
          user: {
            id: session.user.id,
            email: session.user.email ?? "",
            profile,
          },
          loading: false,
        });
      } else {
        set({ user: null, loading: false });
      }
    });
  },

  setUser: (user) => set({ user, loading: false }),

  refreshProfile: async () => {
    const current = get().user;
    if (!current) return;
    const profile = await getUserProfile(current.id);
    set({ user: { ...current, profile } });
  },
}));
