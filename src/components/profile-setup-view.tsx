"use client";

import { useState } from "react";
import { ref, set } from "firebase/database";
import { db } from "@/lib/firebase";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/auth-context";

export default function ProfileSetupView() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("");
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!name || !emoji) {
      toast({
        variant: "destructive",
        title: "Incomplete Profile",
        description: "Please provide both a name and an emoji.",
      });
      return;
    }

    const uniqueId = `ting-${Math.random().toString(36).substr(2, 4)}`;
    const profileData = { name, emoji, id: uniqueId, uid: user.uid };

    try {
      const userRef = ref(db, `users/${user.uid}`);
      const userIdRef = ref(db, `user_ids/${uniqueId}`);
      await set(userRef, profileData);
      await set(userIdRef, user.uid);
      toast({
        title: "Profile created!",
        description: "Welcome to BikWave!",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    }
  };

  return (
    <div className="flex flex-col justify-center items-center h-full p-10">
      <h2 className="text-3xl font-bold mb-6 text-center">Set Up Your Profile</h2>
      <p className="text-muted-foreground mb-4 text-center">This should not be seen. If you see this, something is wrong.</p>
    </div>
  );
}
