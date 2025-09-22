"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

type BlockedUsersPanelProps = {
    backToMenu: () => void;
}

export default function BlockedUsersPanel({ backToMenu }: BlockedUsersPanelProps) {
  return <div className="p-4">
    <Button variant="ghost" onClick={backToMenu} className="mb-4 -ml-4">
        <ArrowLeft className="mr-2 h-4 w-4"/> Back to Menu
    </Button>
    <h2 className="text-xl font-bold">Blocked Users</h2>
    <div className="text-center text-muted-foreground mt-8">
        <p>You have not blocked any users.</p>
    </div>
  </div>;
}
