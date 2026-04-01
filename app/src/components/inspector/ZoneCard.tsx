"use client";
import Link from "next/link";
import { CheckCircle, XCircle, Wrench, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CheckItemStatus } from "@/types";

interface ZoneCardProps {
  zone: {
    id: string;
    roomLabel: string;
    floorLevel: string;
    checkItems: { status: CheckItemStatus }[];
  };
  inspectionId: string;
}

export function ZoneCard({ zone, inspectionId }: ZoneCardProps) {
  const total = zone.checkItems.length;
  const checked = zone.checkItems.filter((i) => i.status !== "UNCHECKED").length;
  const fails = zone.checkItems.filter((i) => i.status === "FAIL").length;
  const repairs = zone.checkItems.filter((i) => i.status === "REPAIR").length;
  const passes = zone.checkItems.filter((i) => i.status === "PASS").length;
  const complete = checked === total && total > 0;

  return (
    <Link href={`/inspect/${inspectionId}/zones/${zone.id}`}>
      <div className={cn(
        "bg-white rounded-xl p-4 flex items-center gap-3 shadow-sm border transition-all active:scale-[0.99]",
        fails > 0 ? "border-red-200" : repairs > 0 ? "border-amber-200" : complete ? "border-green-200" : "border-gray-100"
      )}>
        <div className={cn(
          "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
          fails > 0 ? "bg-red-100" : repairs > 0 ? "bg-amber-100" : complete ? "bg-green-100" : "bg-gray-100"
        )}>
          {fails > 0 ? <XCircle className="w-5 h-5 text-red-500" /> :
           repairs > 0 ? <Wrench className="w-5 h-5 text-amber-500" /> :
           complete ? <CheckCircle className="w-5 h-5 text-green-500" /> :
           <div className="w-5 h-5 rounded-full border-2 border-gray-300" />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm">{zone.roomLabel}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <div className="text-xs text-gray-400">{checked}/{total} checked</div>
            {fails > 0 && <span className="text-xs bg-red-100 text-red-600 px-1.5 rounded font-medium">{fails} fail</span>}
            {repairs > 0 && <span className="text-xs bg-amber-100 text-amber-600 px-1.5 rounded font-medium">{repairs} repair</span>}
          </div>
          <div className="mt-1.5 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-orange-500 rounded-full transition-all" style={{ width: total > 0 ? `${(checked / total) * 100}%` : "0%" }} />
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
      </div>
    </Link>
  );
}
