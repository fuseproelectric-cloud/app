"use client";
import { useState, useCallback } from "react";
import { StatusButtons } from "./StatusButtons";
import { PhotoCapture } from "./PhotoCapture";
import { Camera, MessageSquare, ChevronDown, ChevronUp } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import type { CheckItemStatus, Priority } from "@/types";
import { cn } from "@/lib/utils";

interface CheckItemRowProps {
  item: {
    id: string;
    title: string;
    necReference?: string | null;
    sectionName?: string | null;
    status: CheckItemStatus;
    comment?: string | null;
    priority?: Priority | null;
    isRecommendation: boolean;
    photos: { id: string; fileUrl: string }[];
  };
  onStatusChange: (id: string, status: CheckItemStatus, comment?: string, priority?: Priority | null) => void;
  onPhotoAdded: (checkItemId: string, file: File) => void;
}

export function CheckItemRow({ item, onStatusChange, onPhotoAdded }: CheckItemRowProps) {
  const [expanded, setExpanded] = useState(item.status === "FAIL" || item.status === "REPAIR");
  const [comment, setComment] = useState(item.comment ?? "");
  const [priority, setPriority] = useState<Priority | null>(item.priority ?? null);

  const handleStatusChange = useCallback((status: CheckItemStatus) => {
    const shouldExpand = status === "FAIL" || status === "REPAIR";
    setExpanded(shouldExpand);
    onStatusChange(item.id, status, comment, priority);
  }, [item.id, comment, priority, onStatusChange]);

  const handleCommentBlur = useCallback(() => {
    onStatusChange(item.id, item.status, comment, priority);
  }, [item.id, item.status, comment, priority, onStatusChange]);

  const handlePriorityChange = useCallback((val: string) => {
    const p = val as Priority;
    setPriority(p);
    onStatusChange(item.id, item.status, comment, p);
  }, [item.id, item.status, comment, onStatusChange]);

  return (
    <div className={cn(
      "bg-white rounded-xl p-4 shadow-sm border",
      item.status === "FAIL" ? "border-red-100" :
      item.status === "REPAIR" ? "border-amber-100" :
      item.status === "PASS" ? "border-green-100" : "border-gray-100"
    )}>
      <div className="mb-3">
        <div className="flex items-start gap-2">
          <p className="font-medium text-sm flex-1">{item.title}</p>
          {item.isRecommendation && (
            <Badge variant="outline" className="text-xs shrink-0">Rec.</Badge>
          )}
        </div>
        {item.necReference && (
          <p className="text-xs text-gray-400 mt-0.5">{item.necReference}{item.sectionName ? ` · ${item.sectionName}` : ""}</p>
        )}
      </div>

      <StatusButtons currentStatus={item.status} onStatusChange={handleStatusChange} />

      {(item.status === "FAIL" || item.status === "REPAIR") && (
        <div className="mt-3 space-y-2">
          <Select onValueChange={handlePriorityChange} defaultValue={priority ?? undefined}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Set priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="LOW">Low Priority</SelectItem>
              <SelectItem value="MEDIUM">Medium Priority</SelectItem>
              <SelectItem value="HIGH">High Priority</SelectItem>
              <SelectItem value="CRITICAL">Critical</SelectItem>
            </SelectContent>
          </Select>

          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onBlur={handleCommentBlur}
            placeholder="Add comment (optional)"
            rows={2}
            className="text-sm resize-none"
          />

          <PhotoCapture checkItemId={item.id} photos={item.photos} onPhotoAdded={onPhotoAdded} />
        </div>
      )}
    </div>
  );
}
