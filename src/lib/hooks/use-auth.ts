"use client";
import { useContext } from "react";
import { AuthContext } from "@/components/auth-provider";

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// Helper to get user from session
export const useAuthUser = () => {
  const { session, loading } = useAuth();
  return {
    user: session?.user || null,
    loading,
  };
};
