"use client";

import { useAuth } from "@/contexts/auth-context";
import { FriendRequest } from "@/lib/types";
import { db } from "@/lib/firebase";
import { onValue, ref, remove, set, get } from "firebase/database";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Check, X, UserPlus, Mail, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import StatsCard from "../stats-card";

type FriendRequestWithId = FriendRequest & { uid: string };

export default function NotificationsPanel() {
  const { user, userProfile } = useAuth();
  const [requests, setRequests] = useState<FriendRequestWithId[]>([]);
  const [sentRequestsCount, setSentRequestsCount] = useState(0);
  const [contactsCount, setContactsCount] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    if (!user) return;

    // Received requests
    const receivedRequestsRef = ref(db, `friend_requests/${user.uid}`);
    const unsubscribeReceived = onValue(receivedRequestsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const requestsList: FriendRequestWithId[] = Object.entries(data).map(
          ([uid, req]) => ({
            ...(req as FriendRequest),
            uid,
          })
        );
        setRequests(requestsList);
      } else {
        setRequests([]);
      }
    });

    // Sent requests count
    const sentRequestsRef = ref(db, `sent_friend_requests/${user.uid}`);
    const unsubscribeSent = onValue(sentRequestsRef, (snapshot) => {
        setSentRequestsCount(snapshot.exists() ? Object.keys(snapshot.val()).length : 0);
    });

    // Contacts count
    const contactsRef = ref(db, `contacts/${user.uid}`);
    const unsubscribeContacts = onValue(contactsRef, (snapshot) => {
        setContactsCount(snapshot.exists() ? Object.keys(snapshot.val()).length : 0);
    });


    return () => {
        unsubscribeReceived();
        unsubscribeSent();
        unsubscribeContacts();
    };
  }, [user]);
  
  const handleRequest = async (request: FriendRequestWithId, accept: boolean) => {
    if (!user || !userProfile) return;

    const { uid: fromUid } = request;
    const requestRef = ref(db, `friend_requests/${user.uid}/${fromUid}`);
    const sentRequestRef = ref(db, `sent_friend_requests/${fromUid}/${user.uid}`);
    
    try {
        if (accept) {
            const senderProfileSnap = await get(ref(db, `users/${fromUid}`));
            if (!senderProfileSnap.exists()) {
                toast({ variant: 'destructive', title: 'Could not find user' });
                await remove(requestRef);
                await remove(sentRequestRef);
                return;
            }
            const senderProfile = senderProfileSnap.val();
            
            // Add to each other's contacts
            const userContactRef = ref(db, `contacts/${user.uid}/${fromUid}`);
            await set(userContactRef, { uid: senderProfile.uid, name: senderProfile.name, emoji: senderProfile.emoji });

            const senderContactRef = ref(db, `contacts/${fromUid}/${user.uid}`);
            await set(senderContactRef, { uid: user.uid, name: userProfile.name, emoji: userProfile.emoji });
            
            toast({ title: `You and ${senderProfile.name} are now friends!`});
        }
        
        // Remove the request
        await remove(requestRef);
        await remove(sentRequestRef);

    } catch (error: any) {
        toast({ variant: 'destructive', title: "Error handling request", description: error.message });
    }
  }


  return (
    <div className="p-4 flex flex-col gap-4">
      <h2 className="text-xl font-bold">Notifications</h2>

      <div className="grid grid-cols-3 gap-2">
        <StatsCard icon={Mail} label="Received" value={requests.length} />
        <StatsCard icon={UserPlus} label="Sent" value={sentRequestsCount} />
        <StatsCard icon={Users} label="Friends" value={contactsCount} />
      </div>

      {requests.length === 0 ? (
        <div className="text-center text-muted-foreground pt-8">
          <p>No new notifications.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
            <h3 className="text-lg font-semibold">Friend Requests</h3>
            {requests.map((req) => (
                <div key={req.uid} className="flex items-center p-3 rounded-lg bg-secondary gap-3">
                    <span className="text-2xl">{req.fromEmoji}</span>
                    <div className="flex-grow">
                        <p><span className="font-bold">{req.fromName}</span> sent you a friend request.</p>
                    </div>
                    <div className="flex gap-2">
                        <Button size="icon" variant="ghost" className="bg-green-500/20 hover:bg-green-500/40 text-green-500" onClick={() => handleRequest(req, true)}><Check className="w-5 h-5"/></Button>
                        <Button size="icon" variant="ghost" className="bg-red-500/20 hover:bg-red-500/40 text-red-500" onClick={() => handleRequest(req, false)}><X className="w-5 h-5"/></Button>
                    </div>
                </div>
            ))}
        </div>
      )}
    </div>
  );
}
