"use client";
import { trpc } from "@/lib/trpc";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";

interface InspectorAssignProps {
  workOrderId: string;
  currentInspectorId?: string | null;
  onAssigned?: () => void;
}

export function InspectorAssign({ workOrderId, currentInspectorId, onAssigned }: InspectorAssignProps) {
  const [selectedId, setSelectedId] = useState(currentInspectorId ?? "");
  const { data: inspectors } = trpc.auth.inspectors.useQuery();
  const assignMutation = trpc.workOrder.assign.useMutation();
  const utils = trpc.useUtils();

  async function handleAssign() {
    if (!selectedId) return;
    try {
      await assignMutation.mutateAsync({ id: workOrderId, inspectorId: selectedId });
      await utils.workOrder.byId.invalidate(workOrderId);
      toast.success("Inspector assigned");
      onAssigned?.();
    } catch {
      toast.error("Failed to assign inspector");
    }
  }

  return (
    <div className="flex gap-2">
      <Select value={selectedId} onValueChange={(v) => setSelectedId(v ?? "")}>
        <SelectTrigger className="flex-1">
          <SelectValue placeholder="Select inspector" />
        </SelectTrigger>
        <SelectContent>
          {inspectors?.map((ins) => (
            <SelectItem key={ins.id} value={ins.id}>{ins.name} — {ins.email}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button onClick={handleAssign} disabled={!selectedId || assignMutation.isPending} className="bg-orange-600 hover:bg-orange-500">
        {assignMutation.isPending ? "Assigning..." : "Assign"}
      </Button>
    </div>
  );
}
