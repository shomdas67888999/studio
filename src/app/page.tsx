"use client";

import { useAuth } from "@/contexts/auth-context";
import AuthView from "@/components/auth-view";
import ProfileSetupView from "@/components/profile-setup-view";
import MainAppView from "@/components/main-app-view";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { user, userProfile, loading } = useAuth();

  if (loading) {
    // Return null or a minimal layout instead of a loading spinner
    // to avoid the initial loading screen. The AuthProvider will still
    // handle the redirection once the auth state is determined.
    return null;
  }

  if (!user) {
    return <AuthView />;
  }

  if (!userProfile) {
    return <ProfileSetupView />;
  }

  return <MainAppView />;
}
