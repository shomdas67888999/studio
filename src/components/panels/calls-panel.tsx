"use client";

import { useAuth } from "@/contexts/auth-context";
import { db } from "@/lib/firebase";
import { CallLog, UserProfile } from "@/lib/types";
import { get, onValue, query, ref, orderByChild, limitToLast } from "firebase/database";
import { ArrowDownLeft, ArrowUpRight, Phone, Video } from "lucide-react";
import { useEffect, useState } from "react";
import { formatDistanceToNow } from 'date-fns';

type EnrichedCallLog = CallLog & { 
    id: string;
    peerProfile: UserProfile | null 
};

const CallLogItem = ({ log }: { log: EnrichedCallLog }) => {
    if (!log.peerProfile) return null;

    const isOutgoing = log.direction === 'outgoing';
    
    return (
        <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-secondary">
            <div className="text-4xl">{log.peerProfile.emoji}</div>
            <div className="flex-grow">
                <div className={`font-bold text-lg ${log.status === 'missed' && !isOutgoing ? 'text-destructive' : ''}`}>{log.peerProfile.name}</div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    {isOutgoing ? <ArrowUpRight className="w-4 h-4 text-green-500" /> : <ArrowDownLeft className={`w-4 h-4 ${log.status === 'missed' ? 'text-destructive' : 'text-blue-500'}`} />}
                    <span>{formatDistanceToNow(log.timestamp, { addSuffix: true })}</span>
                </div>
            </div>
            <div className="flex items-center gap-2">
                {log.type === 'video' ? <Video className="w-5 h-5 text-muted-foreground" /> : <Phone className="w-5 h-5 text-muted-foreground" />}
            </div>
        </div>
    )
}

export default function CallsPanel() {
    const { user } = useAuth();
    const [callLogs, setCallLogs] = useState<EnrichedCallLog[]>([]);

    useEffect(() => {
        if (!user) return;

        const callLogsRef = query(ref(db, `call_logs/${user.uid}`), orderByChild('timestamp'), limitToLast(50));
        
        const unsubscribe = onValue(callLogsRef, async (snapshot) => {
            if (snapshot.exists()) {
                const logsData = snapshot.val();
                const logPromises = Object.entries(logsData).map(async ([id, log]) => {
                    const typedLog = log as CallLog;
                    const peerProfileSnap = await get(ref(db, `users/${typedLog.with}`));
                    const peerProfile = peerProfileSnap.exists() ? peerProfileSnap.val() as UserProfile : null;
                    return { ...typedLog, id, peerProfile };
                });
                
                const enrichedLogs = (await Promise.all(logPromises)).sort((a,b) => b.timestamp - a.timestamp);
                setCallLogs(enrichedLogs);
            } else {
                setCallLogs([]);
            }
        });

        return () => unsubscribe();
    }, [user]);

  return (
    <div className="p-4">
        <h2 className="text-xl font-bold mb-4">Call Logs</h2>
        {callLogs.length > 0 ? (
             <div className="flex flex-col gap-2">
                {callLogs.map(log => <CallLogItem key={log.id} log={log} />)}
            </div>
        ) : (
            <div className="text-center text-muted-foreground mt-8">
                <p>No call history yet.</p>
            </div>
        )}
    </div>
  );
}
