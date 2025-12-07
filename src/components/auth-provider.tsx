"use client";

import React, { useState, useEffect, createContext, ReactNode } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { LoadingScreen } from "@/components/layout/loading-screen";

interface AuthContextType {
  user: User | null;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set a timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      console.warn(
        "[Auth] Timeout: Firebase auth took too long, proceeding without user"
      );
      setLoading(false);
    }, 5000); // 5 second timeout

    try {
      const unsubscribe = onAuthStateChanged(
        auth,
        (user) => {
          clearTimeout(timeoutId);
          setUser(user);
          setLoading(false);
          console.log("[Auth] User state:", user?.email || "anonymous");
        },
        (error) => {
          clearTimeout(timeoutId);
          console.error("[Auth] Firebase error:", error?.message || error);
          setLoading(false);
        }
      );

      return () => {
        clearTimeout(timeoutId);
        unsubscribe();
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
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
