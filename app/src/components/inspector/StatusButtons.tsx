"use client";
import type { CheckItemStatus } from "@/types";
import { cn } from "@/lib/utils";

const STATUSES: { status: CheckItemStatus; label: string; bg: string; activeBg: string }[] = [
  { status: "PASS",   label: "Pass",   bg: "bg-gray-100 text-gray-600 border border-gray-200", activeBg: "bg-green-500 text-white border border-green-500" },
  { status: "FAIL",   label: "Fail",   bg: "bg-gray-100 text-gray-600 border border-gray-200", activeBg: "bg-red-500 text-white border border-red-500" },
  { status: "REPAIR", label: "Repair", bg: "bg-gray-100 text-gray-600 border border-gray-200", activeBg: "bg-amber-500 text-white border border-amber-500" },
  { status: "NA",     label: "N/A",    bg: "bg-gray-100 text-gray-600 border border-gray-200", activeBg: "bg-gray-400 text-white border border-gray-400" },
];

interface StatusButtonsProps {
  currentStatus: CheckItemStatus;
  onStatusChange: (status: CheckItemStatus) => void;
  disabled?: boolean;
}

export function StatusButtons({ currentStatus, onStatusChange, disabled }: StatusButtonsProps) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {STATUSES.map(({ status, label, bg, activeBg }) => (
        <button
          key={status}
          disabled={disabled}
          onClick={() => onStatusChange(status)}
          className={cn(
            "min-h-[52px] rounded-xl text-sm font-bold transition-all active:scale-95 select-none",
            currentStatus === status ? activeBg : bg,
            disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
