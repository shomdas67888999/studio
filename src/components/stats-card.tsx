"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

type StatsCardProps = {
  icon: LucideIcon;
  label: string;
  value: number | string;
};

export default function StatsCard({ icon: Icon, label, value }: StatsCardProps) {
  return (
    <Card className="flex flex-col items-center justify-center p-2 text-center">
      <CardHeader className="p-1">
        <Icon className="w-6 h-6 text-primary" />
      </CardHeader>
      <CardContent className="p-1">
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}
