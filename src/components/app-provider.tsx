"use client";

import { createContext, use, useCallback, useEffect, useState } from "react";
import { startOutbox } from "@/lib/outbox";
import { SplashScreen } from "./splash-screen";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";

type AppState = {
  profile: Profile | null;
  email: string | null;
  updateProfile: (patch: Partial<Omit<Profile, "id">>) => Promise<void>;
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    startOutbox();
    const supabase = createClient();
    let cancelled = false;
    (async () => {
      try {
        await load();
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();
    async function load() {
      // getUser checks with the server; offline in the gym, fall back to the saved session.
      const { data: auth } = await supabase.auth.getUser();
      const user = auth.user ?? (await supabase.auth.getSession()).data.session?.user ?? null;
      if (!user || cancelled) return;
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();
      if (cancelled) return;
      setEmail(user.email ?? null);
      setProfile({
        id: user.id,
        display_name: data?.display_name ?? (user.user_metadata?.display_name as string | undefined) ?? null,
        unit: data?.unit ?? "kg",
        weekly_goal: data?.weekly_goal ?? 3,
        friend_code: data?.friend_code ?? null,
      });
    }
    return () => {
      cancelled = true;
    };
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<Omit<Profile, "id">>) => {
      if (!profile) return;
      setProfile({ ...profile, ...patch });
      await createClient().from("profiles").update(patch).eq("id", profile.id);
    },
    [profile],
  );

  return (
    <AppContext value={{ profile, email, updateProfile }}>
      {children}
      <SplashScreen ready={loaded} />
    </AppContext>
  );
}

export function useApp() {
  const ctx = use(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

export function useUnit() {
  return useApp().profile?.unit ?? "kg";
}
