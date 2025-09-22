"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/auth-context";
import { db } from "@/lib/firebase";
import { Message, UserProfile } from "@/lib/types";
import { getChatRoomId } from "@/lib/utils";
import { onValue, push, ref, serverTimestamp, set, remove } from "firebase/database";
import { ArrowLeft, Phone, Send, Video, MoreVertical, ShieldAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CallType } from "../main-app-view";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useMediaQuery } from "@/hooks/use-media-query";
import { motion } from "framer-motion";

type ChatPanelProps = {
  peerUser: UserProfile;
  backToHome: () => void;
  openCall: (peer: UserProfile, type: CallType) => void;
};

export default function ChatPanel({ peerUser, backToHome, openCall }: ChatPanelProps) {
    const { user } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { toast } = useToast();
    const isDesktop = useMediaQuery("(min-width: 768px)");

    useEffect(() => {
        if (!user || !peerUser) return;

        const chatRoomId = getChatRoomId(user.uid, peerUser.uid);
        const messagesRef = ref(db, `chats/${chatRoomId}/messages`);

        const unsubscribe = onValue(messagesRef, (snapshot) => {
            const messagesData = snapshot.val();
            const messagesList: Message[] = messagesData ? Object.values(messagesData) : [];
            setMessages(messagesList);
        });

        return () => unsubscribe();
    }, [user, peerUser]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleBlockUser = async () => {
        if (!user || !peerUser) return;
        try {
            const blockedRef = ref(db, `blocked_users/${user.uid}/${peerUser.uid}`);
            await set(blockedRef, true);
            // Also remove from contacts
            const contactRef1 = ref(db, `contacts/${user.uid}/${peerUser.uid}`);
            await remove(contactRef1);
            const contactRef2 = ref(db, `contacts/${peerUser.uid}/${user.uid}`);
            await remove(contactRef2);
            toast({ title: `${peerUser.name} has been blocked.` });
            backToHome();
        } catch (error: any) {
            toast({ variant: 'destructive', title: "Error blocking user", description: error.message });
        }
    }

    if (!peerUser) {
        return (
            <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>Select a contact to start chatting.</p>
            </div>
        );
    }
    
    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !newMessage.trim()) return;

        const chatRoomId = getChatRoomId(user.uid, peerUser.uid);
        const messagesRef = ref(db, `chats/${chatRoomId}/messages`);
        
        push(messagesRef, {
            text: newMessage,
            sender: user.uid,
            timestamp: serverTimestamp(),
        });

        setNewMessage("");
    };
    
    return (
        <div className="flex flex-col h-full bg-background">
            <header className="flex-shrink-0 flex items-center gap-2 p-3 border-b bg-card">
                {!isDesktop && (
                  <Button variant="ghost" size="icon" onClick={backToHome}>
                      <ArrowLeft />
                  </Button>
                )}
                <span className="text-2xl">{peerUser.emoji}</span>
                <strong className="flex-grow font-bold text-lg">{peerUser.name}</strong>
                <Button variant="ghost" size="icon" onClick={() => openCall(peerUser, 'voice')}><Phone className="w-5 h-5"/></Button>
                <Button variant="ghost" size="icon" onClick={() => openCall(peerUser, 'video')}><Video className="w-5 h-5"/></Button>
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon"><MoreVertical className="w-5 h-5"/></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuItem onClick={handleBlockUser} className="text-destructive">
                            <ShieldAlert className="mr-2 h-4 w-4" />
                            <span>Block User</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </header>
            <div className="flex-grow p-4 overflow-y-auto">
                <div className="flex flex-col gap-3">
                    {messages.map((msg, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                            className={`p-3 rounded-lg max-w-[70%] ${msg.sender === user?.uid ? 'bg-primary text-primary-foreground self-end rounded-br-sm' : 'bg-secondary self-start rounded-bl-sm'}`}
                        >
                           {msg.text}
                        </motion.div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
            </div>
            <form onSubmit={handleSendMessage} className="flex-shrink-0 flex items-center gap-2 p-3 border-t bg-card">
                <Input placeholder="Type a message..." className="flex-grow rounded-full bg-background h-11" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} />
                <Button type="submit" size="icon" className="rounded-full bg-primary w-11 h-11">
                    <Send className="w-5 h-5"/>
                </Button>
            </form>
        </div>
    );
}
