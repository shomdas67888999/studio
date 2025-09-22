"use client";

import { useAuth } from "@/contexts/auth-context";
import { db } from "@/lib/firebase";
import { Message, UserProfile } from "@/lib/types";
import { getChatRoomId } from "@/lib/utils";
import { onValue, ref, get, query, orderByChild, limitToLast } from "firebase/database";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

type HomePanelProps = {
  openChat: (peer: UserProfile) => void;
};

const ContactItem = ({ contact, openChat, user, index }: { contact: UserProfile, openChat: (peer: UserProfile) => void, user: any, index: number }) => {
    const [lastMessage, setLastMessage] = useState<Message | null>(null);

    useEffect(() => {
        if (!user) return;

        const chatRoomId = getChatRoomId(user.uid, contact.uid);
        const messagesRef = query(ref(db, `chats/${chatRoomId}/messages`), orderByChild('timestamp'), limitToLast(1));

        const unsubscribe = onValue(messagesRef, (snapshot) => {
            if (snapshot.exists()) {
                const messagesData = snapshot.val();
                const messageId = Object.keys(messagesData)[0];
                setLastMessage(messagesData[messageId]);
            }
        });

        return () => unsubscribe();
    }, [user, contact]);

    return (
        <motion.button 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => openChat(contact)} 
            className="w-full flex items-center gap-4 p-3 rounded-lg hover:bg-secondary text-left"
        >
            <div className="text-4xl">{contact.emoji}</div>
            <div className="flex-grow overflow-hidden">
                <div className="font-bold text-lg">{contact.name}</div>
                <div className="text-sm text-muted-foreground truncate">{lastMessage ? (lastMessage.sender === user.uid ? `You: ${lastMessage.text}` : lastMessage.text) : "Say hi!"}</div>
            </div>
        </motion.button>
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
                {contacts.map((contact, index) => (
                    <ContactItem key={contact.uid} contact={contact} openChat={openChat} user={user} index={index} />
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
