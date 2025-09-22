"use client";

import { UserProfile } from "@/lib/types";

type HomePanelProps = {
  openChat: (peer: UserProfile) => void;
};
export default function HomePanel({ openChat }: HomePanelProps) {
  return (
    <div className="p-4">
        <h2 className="text-xl font-bold mb-4">Contacts</h2>
        <div className="text-center text-muted-foreground mt-8">
            <p>No contacts yet.</p>
            <p className="text-sm">Use the '+' button to add friends.</p>
        </div>
    </div>
  );
}
