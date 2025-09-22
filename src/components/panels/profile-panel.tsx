"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

type ProfilePanelProps = {
    backToMenu: () => void;
}

export default function ProfilePanel({ backToMenu }: ProfilePanelProps) {
    const { userProfile } = useAuth();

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
                        <Button className="w-full mt-4" onClick={() => alert('Edit profile not implemented yet.')}>
                            <Edit className="mr-2 h-4 w-4"/> Edit Profile
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
