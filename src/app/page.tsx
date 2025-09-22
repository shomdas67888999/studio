"use client";

import { useAuth } from "@/contexts/auth-context";
import AuthView from "@/components/auth-view";
import ProfileSetupView from "@/components/profile-setup-view";
import MainAppView from "@/components/main-app-view";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { user, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-primary">
        <h1 className="text-5xl font-bold" style={{ textShadow: '0 0 10px hsl(var(--primary)), 0 0 20px hsl(var(--primary))'}}>BikWave</h1>
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AuthView />;
  }

  if (!userProfile) {
    return <ProfileSetupView />;
  }

  return <MainAppView />;
}
