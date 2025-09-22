"use client";

import { Button } from "@/components/ui/button";
import { Plus, Menu, UserSearch, Send, Loader2 } from "lucide-react";
import type { Panel } from "./main-app-view";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
import { Input } from "./ui/input";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { get, ref, set } from "firebase/database";
import { db } from "@/lib/firebase";
import { UserProfile } from "@/lib/types";

type AppHeaderProps = {
  setActivePanel: (panel: Panel) => void;
};

const AddFriendDialog = () => {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();
  const [friendId, setFriendId] = useState('');
  const [searchedUser, setSearchedUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [requestSent, setRequestSent] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendId.trim()) return;
    if (friendId.trim() === userProfile?.id) {
        toast({ variant: 'destructive', title: "You can't add yourself!" });
        return;
    }
    setLoading(true);
    setSearchedUser(null);
    setRequestSent(false);

    try {
        const userIdRef = ref(db, `user_ids/${friendId.trim()}`);
        const userIdSnap = await get(userIdRef);

        if (!userIdSnap.exists()) {
            toast({ variant: 'destructive', title: 'User not found' });
            setLoading(false);
            return;
        }

        const friendUid = userIdSnap.val();
        const userRef = ref(db, `users/${friendUid}`);
        const userSnap = await get(userRef);

        if (userSnap.exists()) {
            setSearchedUser(userSnap.val() as UserProfile);
        } else {
            toast({ variant: 'destructive', title: 'User not found' });
        }
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error searching user', description: error.message });
    }
    setLoading(false);
  }

  const handleSendRequest = async () => {
    if (!user || !userProfile || !searchedUser) return;

    setLoading(true);
    try {
        // Check if already friends
        const contactRef = ref(db, `contacts/${user.uid}/${searchedUser.uid}`);
        const contactSnap = await get(contactRef);
        if (contactSnap.exists()) {
            toast({ title: "You are already friends!" });
            setLoading(false);
            return;
        }

        // Check if request already sent
        const requestRef = ref(db, `friend_requests/${searchedUser.uid}/${user.uid}`);
        const requestSnap = await get(requestRef);
        if (requestSnap.exists()) {
            toast({ title: "Friend request already sent." });
            setLoading(false);
            setRequestSent(true);
            return;
        }

        // Send request
        await set(requestRef, {
            from: user.uid,
            fromName: userProfile.name,
            fromEmoji: userProfile.emoji,
            status: 'pending',
        });
        
        // Add to sender's sent requests
        const sentRequestRef = ref(db, `sent_friend_requests/${user.uid}/${searchedUser.uid}`);
        await set(sentRequestRef, {
            to: searchedUser.uid,
            status: 'pending'
        });

        toast({ title: 'Friend request sent!' });
        setRequestSent(true);

    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error sending request', description: error.message });
    }
    setLoading(false);
  }

  return (
    <Dialog onOpenChange={() => {
        setFriendId('');
        setSearchedUser(null);
        setLoading(false);
        setRequestSent(false);
    }}>
      <DialogTrigger asChild>
         <Button variant="ghost" size="icon">
            <Plus />
          </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Friend</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSearch} className="flex items-center gap-2">
            <Input 
                placeholder="Enter friend's ID (e.g. ting-xxxx)"
                value={friendId}
                onChange={(e) => setFriendId(e.target.value)}
            />
            <Button type="submit" size="icon" disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <UserSearch/>}
            </Button>
        </form>

        {loading && !searchedUser && <div className="text-center p-4"><Loader2 className="w-6 h-6 animate-spin mx-auto"/></div>}
        
        {searchedUser && (
            <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary mt-4">
                <div className="text-4xl">{searchedUser.emoji}</div>
                <div className="flex-grow">
                    <div className="font-bold">{searchedUser.name}</div>
                    <div className="text-sm text-muted-foreground">{searchedUser.id}</div>
                </div>
                <Button size="icon" onClick={handleSendRequest} disabled={loading || requestSent}>
                   {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Send/>}
                </Button>
            </div>
        )}

      </DialogContent>
    </Dialog>
  )
}

export default function AppHeader({ setActivePanel }: AppHeaderProps) {
  return (
    <header className="flex-shrink-0 flex justify-between items-center p-3 border-b bg-card">
      <Button variant="ghost" size="icon" onClick={() => setActivePanel("menu")}>
        <Menu />
      </Button>
      <h1 className="text-2xl font-bold text-primary">BikWave</h1>
      <AddFriendDialog />
    </header>
  );
}
