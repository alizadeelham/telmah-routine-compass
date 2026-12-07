import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

interface TelmahAuthValue {
  user: User | null;
  ready: boolean;
}

const TelmahAuthContext = createContext<TelmahAuthValue | null>(null);
const GUEST_AUTH: TelmahAuthValue = { user: null, ready: true };

export function TelmahAuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      setUser(error ? null : data.user);
      setReady(true);
    });

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      if (!active) return;
      setUser(session?.user ?? null);
      setReady(true);
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [queryClient, router]);

  return (
    <TelmahAuthContext.Provider value={{ user, ready }}>{children}</TelmahAuthContext.Provider>
  );
}

export function useTelmahAuth(): TelmahAuthValue {
  return useContext(TelmahAuthContext) ?? GUEST_AUTH;
}
