"use client";

import { useAuth } from "@/contexts/auth-context";
import { db } from "@/lib/firebase";
import { UserProfile, Contact } from "@/lib/types";
import { onValue, ref } from "firebase/database";
import { useEffect, useState } from "react";

type HomePanelProps = {
  openChat: (peer: UserProfile) => void;
};

const ContactItem = ({ contact, openChat }: { contact: UserProfile, openChat: (peer: UserProfile) => void }) => {
    return (
        <button onClick={() => openChat(contact)} className="w-full flex items-center gap-4 p-3 rounded-lg hover:bg-secondary text-left">
            <div className="text-4xl">{contact.emoji}</div>
            <div>
                <div className="font-bold text-lg">{contact.name}</div>
                <div className="text-sm text-muted-foreground">Say hi!</div>
            </div>
        </button>
    )
}

export default function HomePanel({ openChat }: HomePanelProps) {
    const { user } = useAuth();
    const [contacts, setContacts] = useState<UserProfile[]>([]);

    useEffect(() => {
        if (!user) return;

        const contactsRef = ref(db, `contacts/${user.uid}`);
        const unsubscribe = onValue(contactsRef, async (snapshot) => {
            if (snapshot.exists()) {
                const contactIds = Object.keys(snapshot.val());
                const contactPromises = contactIds.map(uid => 
                    get(ref(db, `users/${uid}`)).then(snap => snap.val() as UserProfile)
                );
                const contactProfiles = await Promise.all(contactPromises);
                setContacts(contactProfiles.filter(p => p));
            } else {
                setContacts([]);
            }
        });

        return () => unsubscribe();
    }, [user]);


  return (
    <div className="p-4">
        <h2 className="text-xl font-bold mb-4">Contacts</h2>
        {contacts.length > 0 ? (
            <div className="flex flex-col gap-2">
                {contacts.map(contact => (
                    <ContactItem key={contact.uid} contact={contact} openChat={openChat} />
                ))}
            </div>
        ) : (
            <div className="text-center text-muted-foreground mt-8">
                <p>No contacts yet.</p>
                <p className="text-sm">Use the '+' button to add friends.</p>
            </div>
        )}
    </div>
  );
}
