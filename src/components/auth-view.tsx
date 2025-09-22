"use client";

import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { set, ref } from "firebase/database";

export default function AuthView() {
  const [activeTab, setActiveTab] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("");
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: error.message,
      });
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !emoji) {
      toast({
        variant: "destructive",
        title: "Incomplete Profile",
        description: "Please provide both a name and an emoji.",
      });
      return;
    }
    
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      if (user) {
        const uniqueId = `ting-${Math.random().toString(36).substr(2, 4)}`;
        const profileData = { name, emoji, id: uniqueId, uid: user.uid };

        const userRef = ref(db, `users/${user.uid}`);
        const userIdRef = ref(db, `user_ids/${uniqueId}`);
        
        await set(userRef, profileData);
        await set(userIdRef, user.uid);
        
        toast({
          title: "Profile created!",
          description: "Welcome to BikWave!",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Sign Up Error",
        description: error.message,
      });
    }
  };
  
  const renderForm = (isLogin: boolean) => (
      <form onSubmit={isLogin ? handleLogin : handleSignUp} className="w-full max-w-sm flex flex-col gap-4">
        {!isLogin && (
            <div className="flex gap-4">
                <Input
                  type="text"
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="rounded-full border-2 border-accent bg-transparent text-foreground placeholder:text-muted-foreground focus:ring-accent focus:shadow-accent h-12 text-center text-base flex-grow"
                />
                <Input
                  type="text"
                  placeholder="😎"
                  value={emoji}
                  onChange={(e) => setEmoji(e.target.value)}
                  maxLength={2}
                  required
                  className="rounded-full border-2 border-accent bg-transparent text-foreground placeholder:text-muted-foreground focus:ring-accent focus:shadow-accent h-12 text-center text-base w-20"
                />
            </div>
        )}
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="rounded-full border-2 border-accent bg-transparent text-foreground placeholder:text-muted-foreground focus:ring-accent focus:shadow-accent h-12 text-center text-base"
        />
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="rounded-full border-2 border-accent bg-transparent text-foreground placeholder:text-muted-foreground focus:ring-accent focus:shadow-accent h-12 text-center text-base"
        />
        <Button
          type="submit"
          className="rounded-full font-bold h-12 text-lg hover:shadow-pink transition-shadow mt-2"
        >
          {isLogin ? "Log In" : "Sign Up"}
        </Button>
      </form>
  )

  return (
    <div className="flex flex-col justify-center items-center h-full p-10">
      <h1 className="text-5xl font-bold text-primary mb-2" style={{ textShadow: '0 0 10px hsl(var(--primary)), 0 0 20px hsl(var(--primary))'}}>
        BikWave
      </h1>
      <p className="text-muted-foreground mb-8">Real-time Messaging Reimagined</p>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full max-w-sm">
        <TabsList className="grid w-full grid-cols-2 rounded-full h-12 p-1.5 bg-secondary">
          <TabsTrigger value="login" className="rounded-full h-full data-[state=active]:bg-background">Login</TabsTrigger>
          <TabsTrigger value="signup" className="rounded-full h-full data-[state=active]:bg-background">Sign Up</TabsTrigger>
        </TabsList>
        <TabsContent value="login" className="mt-6">
            {renderForm(true)}
        </TabsContent>
        <TabsContent value="signup" className="mt-6">
            {renderForm(false)}
        </TabsContent>
      </Tabs>
    </div>
  );
}