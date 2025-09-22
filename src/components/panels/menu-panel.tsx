"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { auth } from "@/lib/firebase";
import { Panel } from "../main-app-view";
import ThemeToggle from "../theme-toggle";
import { ChevronRight, LogOut, Moon, Sun, User, UserX } from "lucide-react";
import { useTheme } from "../theme-provider";

type MenuPanelProps = {
  setActivePanel: (panel: Panel) => void;
}

const MenuItem = ({ icon, text, onClick, hasChevron = false, isDestructive = false }: { icon: React.ReactNode, text: string, onClick: () => void, hasChevron?: boolean, isDestructive?: boolean }) => (
    <Button variant="ghost" className={`w-full justify-start h-14 text-base ${isDestructive ? 'text-destructive hover:text-destructive' : ''}`} onClick={onClick}>
        {icon}
        <span className="flex-grow text-left">{text}</span>
        {hasChevron && <ChevronRight className="w-5 h-5 text-muted-foreground" />}
    </Button>
);


export default function MenuPanel({ setActivePanel }: MenuPanelProps) {
    const { userProfile } = useAuth();
    const { theme } = useTheme();
    
    const handleLogout = () => {
        auth.signOut();
    };

    return (
        <div className="p-2 flex flex-col">
            <div className="flex items-center gap-4 p-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center text-4xl">
                    {userProfile?.emoji}
                </div>
                <div>
                    <h2 className="text-2xl font-bold">{userProfile?.name}</h2>
                    <p className="text-muted-foreground">{userProfile?.id}</p>
                </div>
            </div>
            
            <div className="flex flex-col gap-1">
                <MenuItem icon={<User className="mr-4"/>} text="My Profile" onClick={() => alert("Profile view not implemented")} hasChevron />
                <MenuItem icon={<UserX className="mr-4"/>} text="Blocked Users" onClick={() => setActivePanel('blocked')} hasChevron />
                
                <div className="flex items-center justify-between px-4 py-2 h-14">
                    <div className="flex items-center">
                        { theme === 'dark' ? <Moon className="mr-4" /> : <Sun className="mr-4" /> }
                        <span>Theme</span>
                    </div>
                    <ThemeToggle />
                </div>
                
                <MenuItem icon={<LogOut className="mr-4"/>} text="Logout" onClick={handleLogout} isDestructive />
            </div>
        </div>
    );
}
