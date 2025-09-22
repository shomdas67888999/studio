"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { db } from "@/lib/firebase";
import { UserProfile } from "@/lib/types";
import { onValue, ref, get, remove } from "firebase/database";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";

type BlockedUsersPanelProps = {
    backToMenu: () => void;
}

export default function BlockedUsersPanel({ backToMenu }: BlockedUsersPanelProps) {
    const { user } = useAuth();
    const [blockedUsers, setBlockedUsers] = useState<UserProfile[]>([]);
    const { toast } = useToast();

    useEffect(() => {
        if (!user) return;
        const blockedRef = ref(db, `blocked_users/${user.uid}`);
        const unsubscribe = onValue(blockedRef, async (snapshot) => {
            if (snapshot.exists()) {
                const blockedIds = Object.keys(snapshot.val());
                const userPromises = blockedIds.map(uid => 
                    get(ref(db, `users/${uid}`)).then(snap => snap.val() as UserProfile)
                );
                const userProfiles = await Promise.all(userPromises);
                setBlockedUsers(userProfiles.filter(p => p));
            } else {
                setBlockedUsers([]);
            }
        });
        return () => unsubscribe();
    }, [user]);

    const handleUnblock = async (blockedUser: UserProfile) => {
        if (!user) return;
        try {
            const blockedRef = ref(db, `blocked_users/${user.uid}/${blockedUser.uid}`);
            await remove(blockedRef);
            toast({ title: `${blockedUser.name} has been unblocked.` });
        } catch (error: any) {
            toast({ variant: 'destructive', title: "Error unblocking user", description: error.message });
        }
    }

  return (
    <div className="p-4">
        <Button variant="ghost" onClick={backToMenu} className="mb-4 -ml-4">
            <ArrowLeft className="mr-2 h-4 w-4"/> Back to Menu
        </Button>
        <h2 className="text-xl font-bold">Blocked Users</h2>
        {blockedUsers.length > 0 ? (
            <div className="flex flex-col gap-2 mt-4">
                {blockedUsers.map(bu => (
                    <div key={bu.uid} className="flex items-center p-3 rounded-lg bg-secondary gap-3">
                        <span className="text-2xl">{bu.emoji}</span>
                        <div className="flex-grow">
                            <p className="font-bold">{bu.name}</p>
                            <p className="text-sm text-muted-foreground">{bu.id}</p>
                        </div>
                        <Button variant="outline" onClick={() => handleUnblock(bu)}>Unblock</Button>
                    </div>
                ))}
            </div>
        ) : (
            <div className="text-center text-muted-foreground mt-8">
                <p>You have not blocked any users.</p>
            </div>
        )}
    </div>
  );
}
