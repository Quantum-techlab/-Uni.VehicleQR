"use client";

import React, { useState, useEffect, createContext, ReactNode } from "react";
import { Session } from "@supabase/supabase-js";
import { supabaseClient } from "@/lib/supabase-client";
import { LoadingScreen } from "@/components/layout/loading-screen";

interface AuthContextType {
  session: Session | null;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set a timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      console.warn(
        "[Auth] Timeout: Supabase auth took too long, proceeding without session",
      );
      setLoading(false);
    }, 5000); // 5 second timeout

    try {
      // Check current session
      supabaseClient.auth.getSession().then(({ data: { session } }) => {
        clearTimeout(timeoutId);
        setSession(session);
        setLoading(false);
        console.log(
          "[Auth] Session state:",
          session?.user?.email || "anonymous",
        );
      });

      // Subscribe to auth state changes
      const {
        data: { subscription },
      } = supabaseClient.auth.onAuthStateChange((event, session) => {
        clearTimeout(timeoutId);
        setSession(session);
        console.log(
          "[Auth] Auth state changed:",
          event,
          session?.user?.email || "anonymous",
        );
      });

      return () => {
        clearTimeout(timeoutId);
        subscription?.unsubscribe();
      };
    } catch (err) {
      clearTimeout(timeoutId);
      console.error("[Auth] Setup error:", err);
      setLoading(false);
    }
  }, []);

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <AuthContext.Provider value={{ session, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
