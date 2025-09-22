"use client";

import { Button } from "@/components/ui/button";
import { Home, Bell, Phone } from "lucide-react";
import type { Panel } from "./main-app-view";
import { Badge } from "./ui/badge";

type AppFooterProps = {
  activePanel: Panel;
  setActivePanel: (panel: Panel) => void;
};

export default function AppFooter({ activePanel, setActivePanel }: AppFooterProps) {
  // TODO: Realtime notification badge count
  const notificationCount = 0;

  const navItems = [
    { panel: "home", icon: Home, label: "Home" },
    { panel: "notifications", icon: Bell, label: "Notifications", badge: notificationCount },
    { panel: "calls", icon: Phone, label: "Calls" },
  ];

  return (
    <footer className="flex-shrink-0 flex justify-around items-center p-2 border-t bg-card">
      {navItems.map((item) => (
        <Button
          key={item.panel}
          variant="ghost"
          className={`flex flex-col h-auto p-2 transition-colors duration-300 ${activePanel === item.panel ? "text-primary" : "text-muted-foreground"}`}
          onClick={() => setActivePanel(item.panel as Panel)}
        >
          <div className="relative">
            <item.icon className="w-6 h-6" />
            {item.badge && item.badge > 0 ? (
              <Badge variant="destructive" className="absolute -top-2 -right-2 px-1.5 py-0.5 text-xs h-auto leading-tight rounded-full">
                {item.badge}
              </Badge>
            ) : null}
          </div>
          <span className="text-xs mt-1">{item.label}</span>
        </Button>
      ))}
    </footer>
  );
}
