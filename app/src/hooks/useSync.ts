"use client";

import { useState, useCallback } from "react";
import { getPendingItems, markSynced, clearSynced } from "@/lib/offline/syncQueue";
import { localDb } from "@/lib/offline/db";
import { trpc } from "@/lib/trpc";

export function useSync() {
  const [syncing, setSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const syncBatch = trpc.checkItem.syncBatch.useMutation();

  const checkPending = useCallback(async () => {
    const items = await getPendingItems();
    setPendingCount(items.length);
  }, []);

  const sync = useCallback(async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      const items = await getPendingItems();
      if (items.length === 0) return;

      // Group by type
      const checkItemUpdates = items
        .filter((i) => i.type === "check_item_update")
        .map((i) => i.data as { id: string; status: string; comment?: string; priority?: string; checkedAt?: string });

      if (checkItemUpdates.length > 0) {
        await syncBatch.mutateAsync(
          checkItemUpdates as Parameters<typeof syncBatch.mutateAsync>[0]
        );
      }

      // Upload pending photos
      const unsyncedPhotos = await localDb.photos.where("synced").equals(0).toArray();
      for (const photo of unsyncedPhotos) {
        const formData = new FormData();
        formData.append("file", photo.blob, photo.fileName);
        formData.append("checkItemId", photo.checkItemId);
        formData.append("localId", photo.id);

        const res = await fetch("/api/upload", { method: "POST", body: formData });
        if (res.ok) {
          await localDb.photos.update(photo.id, { synced: true });
        }
      }

      // Mark queue items as synced
      for (const item of items) {
        if (item.localId !== undefined) await markSynced(item.localId);
      }

      await clearSynced();
      setPendingCount(0);
    } finally {
      setSyncing(false);
    }
  }, [syncing, syncBatch]);

  return { syncing, pendingCount, sync, checkPending };
}
