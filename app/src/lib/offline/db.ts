import Dexie, { type Table } from "dexie";
import type { SyncQueueItem } from "@/types";

export interface LocalCheckItem {
  id: string;
  zoneId: string;
  status: string;
  comment?: string;
  priority?: string;
  checkedAt?: string;
  updatedAt: string;
}

export interface LocalPhoto {
  id: string;
  checkItemId: string;
  blob: Blob;
  fileName: string;
  synced: boolean;
  localUrl?: string;
  serverUrl?: string;
}

export interface LocalVoiceNote {
  id: string;
  checkItemId: string;
  blob: Blob;
  durationSeconds?: number;
  synced: boolean;
  serverUrl?: string;
}

export class FieldServiceDB extends Dexie {
  checkItems!: Table<LocalCheckItem>;
  photos!: Table<LocalPhoto>;
  voiceNotes!: Table<LocalVoiceNote>;
  syncQueue!: Table<SyncQueueItem>;

  constructor() {
    super("FieldServiceDB");
    this.version(1).stores({
      checkItems: "id, zoneId, status",
      photos: "id, checkItemId, synced",
      voiceNotes: "id, checkItemId, synced",
      syncQueue: "++localId, type, entityId, timestamp, synced",
    });
  }
}

export const localDb = new FieldServiceDB();
