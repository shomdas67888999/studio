"use client";

import { Button } from "@/components/ui/button";
import { Plus, Menu } from "lucide-react";
import type { Panel } from "./main-app-view";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type AppHeaderProps = {
  setActivePanel: (panel: Panel) => void;
};

// TODO: Implement Add Friend Modal logic
const AddFriendDialog = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
         <Button variant="ghost" size="icon">
            <Plus />
          </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Friend</DialogTitle>
        </DialogHeader>
        <p>Add friend functionality not yet implemented.</p>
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
      <h1 className="text-2xl font-bold text-primary">Vibes</h1>
      <AddFriendDialog />
    </header>
  );
}
