"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit, Save, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { ref, update } from "firebase/database";
import { db } from "@/lib/firebase";

type ProfilePanelProps = {
    backToMenu: () => void;
}

export default function ProfilePanel({ backToMenu }: ProfilePanelProps) {
    const { user, userProfile } = useAuth();
    const { toast } = useToast();
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(userProfile?.name || "");
    const [emoji, setEmoji] = useState(userProfile?.emoji || "");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (userProfile) {
            setName(userProfile.name);
            setEmoji(userProfile.emoji);
        }
    }, [userProfile]);

    const handleSaveChanges = async () => {
        if (!user || !userProfile) return;

        if (!name.trim() || !emoji.trim()) {
            toast({ variant: 'destructive', title: "Name and emoji cannot be empty."});
            return;
        }

        setLoading(true);
        try {
            const userRef = ref(db, `users/${user.uid}`);
            await update(userRef, {
                name: name,
                emoji: emoji
            });
            toast({ title: "Profile updated successfully!" });
            setIsEditing(false);
        } catch (error: any) {
            toast({ variant: 'destructive', title: "Error updating profile", description: error.message });
        }
        setLoading(false);
    }

    return (
        <div className="p-4">
            <div className="flex items-center mb-4">
                <Button variant="ghost" size="icon" onClick={backToMenu} className="-ml-2 mr-2">
                    <ArrowLeft className="h-5 w-5"/>
                </Button>
                <h2 className="text-xl font-bold">My Profile</h2>
            </div>
            
            {userProfile && (
                <Card>
                    <CardHeader className="items-center text-center">
                        <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center text-6xl mb-2">
                            {userProfile.emoji}
                        </div>
                        <CardTitle>{userProfile.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-1">
                            <Label htmlFor="name">Name</Label>
                            <Input id="name" value={userProfile.name} readOnly />
                        </div>
                         <div className="space-y-1">
                            <Label htmlFor="emoji">Emoji</Label>
                            <Input id="emoji" value={userProfile.emoji} readOnly />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="id">User ID</Label>
                            <Input id="id" value={userProfile.id} readOnly />
                        </div>

                        <Dialog open={isEditing} onOpenChange={setIsEditing}>
                            <DialogTrigger asChild>
                                <Button className="w-full mt-4">
                                    <Edit className="mr-2 h-4 w-4"/> Edit Profile
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Edit Profile</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="edit-name">Name</Label>
                                        <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="edit-emoji">Emoji</Label>
                                        <Input id="edit-emoji" value={emoji} onChange={(e) => setEmoji(e.target.value)} maxLength={2} />
                                    </div>
                                    <Button onClick={handleSaveChanges} disabled={loading} className="w-full">
                                        {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Save className="mr-2 h-4 w-4" />}
                                        Save Changes
                                    </Button>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}