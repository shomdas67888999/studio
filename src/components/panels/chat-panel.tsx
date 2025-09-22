"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Phone, Send, Video } from "lucide-react";
import { UserProfile } from "@/lib/types";

type ChatPanelProps = {
  peerUser: UserProfile;
  backToHome: () => void;
};

export default function ChatPanel({ peerUser, backToHome }: ChatPanelProps) {
    if (!peerUser) {
        return (
            <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>Select a contact to start chatting.</p>
            </div>
        );
    }
    
    return (
        <div className="flex flex-col h-full bg-background">
            <header className="flex-shrink-0 flex items-center gap-2 p-3 border-b bg-card">
                <Button variant="ghost" size="icon" onClick={backToHome}>
                    <ArrowLeft />
                </Button>
                <span className="text-2xl">{peerUser.emoji}</span>
                <strong className="flex-grow font-bold text-lg">{peerUser.name}</strong>
                <Button variant="ghost" size="icon"><Phone className="w-5 h-5"/></Button>
                <Button variant="ghost" size="icon"><Video className="w-5 h-5"/></Button>
            </header>
            <div className="flex-grow p-4 overflow-y-auto">
                <div className="flex flex-col gap-3">
                    {/* Placeholder for messages */}
                    <div className="p-3 rounded-lg bg-secondary max-w-[70%] self-start rounded-bl-sm">
                        Hello! This is where messages will appear.
                    </div>
                     <div className="p-3 rounded-lg bg-primary text-primary-foreground max-w-[70%] self-end rounded-br-sm">
                        Awesome! Can't wait to see it working.
                    </div>
                </div>
            </div>
            <form className="flex-shrink-0 flex items-center gap-2 p-3 border-t bg-card">
                <Input placeholder="Type a message..." className="flex-grow rounded-full bg-background h-11"/>
                <Button type="submit" size="icon" className="rounded-full bg-primary w-11 h-11">
                    <Send className="w-5 h-5"/>
                </Button>
            </form>
        </div>
    );
}
