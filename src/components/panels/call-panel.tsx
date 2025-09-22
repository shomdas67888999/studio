"use client";

import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { Call, UserProfile } from "@/lib/types";
import { ArrowLeft, Mic, MicOff, PhoneOff, Video, VideoOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CallType } from "../main-app-view";
import { db } from "@/lib/firebase";
import { push, ref, serverTimestamp } from "firebase/database";

type CallPanelProps = {
  peerUser: UserProfile;
  backToChat: () => void;
  callType: CallType;
};

export default function CallPanel({ peerUser, backToChat, callType }: CallPanelProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [callDetails, setCallDetails] = useState<Call | null>(null);

  const [hasPermission, setHasPermission] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const [isMicOn, setMic] = useState(true);
  const [isCameraOn, setCamera] = useState(callType === 'video');

  useEffect(() => {
    const getPermissions = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: callType === 'video', 
            audio: true
        });
        setHasPermission(true);

        if (callType === 'video' && videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing media devices:', error);
        setHasPermission(false);
        toast({
          variant: 'destructive',
          title: 'Media Access Denied',
          description: 'Please enable camera and microphone permissions in your browser settings.',
        });
      }
    };

    getPermissions();
  }, [callType, toast]);

  const handleEndCall = async () => {
    if (!user) return;
    try {
        const callLogRef = ref(db, `call_logs/${user.uid}`);
        await push(callLogRef, {
            with: peerUser.uid,
            type: callType,
            status: 'ended', // Or 'rejected', 'missed'
            timestamp: serverTimestamp(),
            direction: 'outgoing', // Or 'incoming'
        });

        // Also log for the peer
        const peerCallLogRef = ref(db, `call_logs/${peerUser.uid}`);
         await push(peerCallLogRef, {
            with: user.uid,
            type: callType,
            status: 'ended', 
            timestamp: serverTimestamp(),
            direction: 'incoming',
        });
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error logging call', description: error.message });
    }
    backToChat();
  };
  
  const showVideo = callType === 'video' && isCameraOn;

  return (
    <div className="flex flex-col h-full bg-black text-white relative">
       <header className="absolute top-0 left-0 right-0 z-10 flex items-center gap-2 p-3 bg-gradient-to-b from-black/50 to-transparent">
        <Button variant="ghost" size="icon" onClick={handleEndCall}>
          <ArrowLeft />
        </Button>
        <div className="flex-grow">
          <strong className="font-bold text-lg">{peerUser.name}</strong>
          <p className="text-sm text-neutral-300">Ringing...</p>
        </div>
      </header>

      <div className="flex-grow flex items-center justify-center">
        { showVideo && hasPermission ? (
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted />
        ) : (
            <div className="flex flex-col items-center gap-4">
                <div className="text-8xl">{peerUser.emoji}</div>
                <h2 className="text-3xl font-bold">{peerUser.name}</h2>
                { !hasPermission && (
                    <Alert variant="destructive" className="bg-red-900/50 border-red-500/50 text-white max-w-sm">
                        <AlertTitle>Media Access Required</AlertTitle>
                        <AlertDescription>
                            Please allow camera and microphone access to use this feature.
                        </AlertDescription>
                    </Alert>
                )}
            </div>
        )}
      </div>
      
      <div className="absolute inset-0 bg-black/30"></div>

      <div className="absolute bottom-0 left-0 right-0 z-10 flex justify-center items-center p-6 bg-gradient-to-t from-black/50 to-transparent">
        <div className="flex gap-4">
            <Button variant="secondary" size="icon" className={`w-16 h-16 rounded-full ${isMicOn ? 'bg-white/20' : 'bg-white/10'}`} onClick={() => setMic(!isMicOn)}>
                { isMicOn ? <Mic/> : <MicOff/>}
            </Button>
            { callType === 'video' && (
                <Button variant="secondary" size="icon" className={`w-16 h-16 rounded-full ${isCameraOn ? 'bg-white/20' : 'bg-white/10'}`} onClick={() => setCamera(!isCameraOn)}>
                    { isCameraOn ? <Video/> : <VideoOff/>}
                </Button>
            )}
             <Button variant="destructive" size="icon" className="w-16 h-16 rounded-full" onClick={handleEndCall}>
                <PhoneOff/>
            </Button>
        </div>
      </div>
    </div>
  );
}
