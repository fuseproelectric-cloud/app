import { localDb } from "./db";
import type { SyncQueueItem } from "@/types";

export async function enqueue(type: string, entityId: string, data: Record<string, unknown>) {
  await localDb.syncQueue.add({
    type,
    entityId,
    data,
    timestamp: Date.now(),
    synced: false,
  });
}

export async function getPendingItems(): Promise<SyncQueueItem[]> {
  return localDb.syncQueue
    .where("synced")
    .equals(0)
    .sortBy("timestamp");
}

export async function markSynced(localId: number) {
  await localDb.syncQueue.update(localId, { synced: true });
}

export async function clearSynced() {
  await localDb.syncQueue.where("synced").equals(1).delete();
}
