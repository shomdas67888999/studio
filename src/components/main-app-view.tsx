"use client";

import { useState } from "react";
import AppHeader from "@/components/app-header";
import AppFooter from "@/components/app-footer";

import HomePanel from "@/components/panels/home-panel";
import NotificationsPanel from "@/components/panels/notifications-panel";
import CallsPanel from "@/components/panels/calls-panel";
import MenuPanel from "@/components/panels/menu-panel";
import ChatPanel from "@/components/panels/chat-panel";
import BlockedUsersPanel from "@/components/panels/blocked-users-panel";
import CallPanel from "@/components/panels/call-panel";
import { UserProfile } from "@/lib/types";
import { useMediaQuery } from "@/hooks/use-media-query";
import ProfilePanel from "./panels/profile-panel";
import { motion, AnimatePresence } from "framer-motion";

export type Panel = "home" | "notifications" | "calls" | "menu" | "chat" | "blocked" | "call" | "profile";

export type CallType = 'video' | 'voice';

export default function MainAppView() {
  const [activePanel, setActivePanel] = useState<Panel>("home");
  const [chatPeer, setChatPeer] = useState<UserProfile | null>(null);
  const [callPeer, setCallPeer] = useState<UserProfile | null>(null);
  const [callType, setCallType] = useState<CallType>('video');
  const isDesktop = useMediaQuery("(min-width: 768px)");


  const navigateToPanel = (panel: Panel) => {
    if (panel !== 'chat') {
        setChatPeer(null); 
    }
    setActivePanel(panel);
  };

  const openChat = (peer: UserProfile) => {
    setChatPeer(peer);
    if (!isDesktop) {
        setActivePanel("chat");
    }
  };

  const openCall = (peer: UserProfile, type: CallType) => {
    setCallPeer(peer);
    setCallType(type);
    setActivePanel("call");
  };
  
  const backToHome = () => {
    setChatPeer(null);
    navigateToPanel('home');
  }

  const renderPanel = () => {
    const panelVariants = {
      initial: { opacity: 0, x: -10 },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: 10 },
    };

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={activePanel}
                variants={panelVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.2 }}
                className="h-full"
            >
                {(() => {
                    switch (activePanel) {
                        case "home":
                          return <HomePanel openChat={openChat} />;
                        case "notifications":
                          return <NotificationsPanel />;
                        case "calls":
                          return <CallsPanel />;
                        case "menu":
                          return <MenuPanel setActivePanel={navigateToPanel} />;
                        case "chat":
                          return <ChatPanel peerUser={chatPeer!} backToHome={backToHome} openCall={openCall} />;
                        case "blocked":
                          return <BlockedUsersPanel backToMenu={() => navigateToPanel('menu')} />;
                        case "call":
                          return <CallPanel peerUser={callPeer!} backToChat={() => openChat(callPeer!)} callType={callType} />;
                        case "profile":
                          return <ProfilePanel backToMenu={() => navigateToPanel('menu')} />;
                        default:
                          return <HomePanel openChat={openChat} />;
                    }
                })()}
            </motion.div>
        </AnimatePresence>
    )
  };
  
  if (isDesktop) {
    return (
      <div className="flex h-full">
        <div className="w-1/3 border-r border-border flex flex-col">
            <AppHeader setActivePanel={navigateToPanel} />
             <div className="flex-grow overflow-y-auto bg-background">
                <HomePanel openChat={openChat} />
            </div>
        </div>
        <div className="w-2/3 flex flex-col">
           {chatPeer ? (
             <ChatPanel peerUser={chatPeer} backToHome={backToHome} openCall={openCall} />
           ) : (
             <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>Select a contact to start chatting.</p>
            </div>
           )}
        </div>
      </div>
    )
  }

  const showFooter = activePanel !== "chat" && activePanel !== "blocked" && activePanel !== "call" && activePanel !== "profile";
  const showHeader = showFooter;

  return (
    <div className="flex flex-col h-full">
      {showHeader && <AppHeader setActivePanel={navigateToPanel} />}
      <div className="flex-grow overflow-y-auto bg-background">
        {renderPanel()}
      </div>
      {showFooter && <AppFooter activePanel={activePanel} setActivePanel={navigateToPanel} />}
    </div>
  );
}
