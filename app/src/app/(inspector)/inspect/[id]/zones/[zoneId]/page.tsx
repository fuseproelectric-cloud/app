"use client";
import { use, useCallback, useState } from "react";
import { trpc } from "@/lib/trpc";
import { CheckItemRow } from "@/components/inspector/CheckItemRow";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { enqueue } from "@/lib/offline/syncQueue";
import { localDb } from "@/lib/offline/db";
import { nanoid } from "nanoid";
import { toast } from "sonner";
import type { CheckItemStatus, Priority } from "@/types";
import { useInspectionStore } from "@/stores/inspectionStore";

export default function ZoneChecklistPage({
  params,
}: {
  params: Promise<{ id: string; zoneId: string }>;
}) {
  const { id, zoneId } = use(params);
  const { data: zone, isLoading, refetch } = trpc.zone.byId.useQuery(zoneId);
  const updateMutation = trpc.checkItem.updateStatus.useMutation();
  const utils = trpc.useUtils();
  const [saving, setSaving] = useState<string | null>(null);
  const { updateItem } = useInspectionStore();

  const handleStatusChange = useCallback(async (
    itemId: string,
    status: CheckItemStatus,
    comment?: string,
    priority?: Priority | null
  ) => {
    setSaving(itemId);
    try {
      // Optimistically save to local store
      updateItem({ id: itemId, status, comment, priority: priority ?? undefined });

      // Try server first
      try {
        await updateMutation.mutateAsync({ id: itemId, status, comment, priority });
        await refetch();
        await utils.zone.byInspection.invalidate(id);
      } catch {
        // Offline — save to queue
        await enqueue("check_item_update", itemId, {
          id: itemId,
          status,
          comment,
          priority,
          checkedAt: new Date().toISOString(),
        });
        toast.info("Saved offline");
      }
    } finally {
      setSaving(null);
    }
  }, [updateMutation, refetch, updateItem]);

  const handlePhotoAdded = useCallback(async (checkItemId: string, file: File) => {
    const localId = nanoid();
    const blob = file;

    // Save locally
    await localDb.photos.add({
      id: localId,
      checkItemId,
      blob,
      fileName: file.name,
      synced: false,
      localUrl: URL.createObjectURL(blob),
    });

    // Try upload
    const formData = new FormData();
    formData.append("file", file, file.name);
    formData.append("checkItemId", checkItemId);
    formData.append("localId", localId);

    try {
      await fetch("/api/upload", { method: "POST", body: formData });
      await localDb.photos.update(localId, { synced: true });
      await refetch();
    } catch {
      toast.info("Photo saved offline");
    }
  }, [refetch]);

  const total = zone?.checkItems.length ?? 0;
  const checked = zone?.checkItems.filter((i) => i.status !== "UNCHECKED").length ?? 0;

  return (
    <div className="p-4 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <Link href={`/inspect/${id}/zones`}>
          <Button variant="ghost" size="sm" className="p-1 h-8 w-8">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-lg font-bold leading-tight">{zone?.roomLabel ?? "Loading..."}</h1>
          <p className="text-xs text-gray-400">{checked}/{total} checked</p>
        </div>
      </div>

      {/* Mini progress */}
      <div className="h-1.5 bg-gray-100 rounded-full mb-4 overflow-hidden">
        <div className="h-full bg-orange-500 rounded-full transition-all" style={{ width: total > 0 ? `${(checked / total) * 100}%` : "0%" }} />
      </div>

      {isLoading ? (
        <div className="text-gray-400 text-sm text-center py-8">Loading...</div>
      ) : (
        <div className="space-y-3">
          {zone?.checkItems.map((item) => (
            <CheckItemRow
              key={item.id}
              item={item as any}
              onStatusChange={handleStatusChange}
              onPhotoAdded={handlePhotoAdded}
            />
          ))}
        </div>
      )}

      {checked === total && total > 0 && (
        <div className="mt-4">
          <Link href={`/inspect/${id}/zones`}>
            <Button className="w-full bg-green-600 hover:bg-green-700 min-h-[48px]">
              <CheckCircle2 className="w-5 h-5 mr-2" />Zone Complete
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
