"use client";
import { useOffline } from "@/hooks/useOffline";
import { WifiOff, Wifi } from "lucide-react";

export function OfflineIndicator() {
  const isOffline = useOffline();

  if (!isOffline) return null;

  return (
    <div className="bg-orange-500 text-white text-xs px-3 py-1.5 flex items-center justify-center gap-1.5 sticky top-0 z-50">
      <WifiOff className="w-3 h-3" />
      <span>You are offline — changes saved locally</span>
    </div>
  );
}
