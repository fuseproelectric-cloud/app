export type UserRole = "ADMIN" | "DISPATCHER" | "INSPECTOR";
export type WorkOrderStatus = "NEW" | "ASSIGNED" | "IN_PROGRESS" | "COMPLETED" | "UNDER_REVIEW" | "SENT_TO_CLIENT";
export type CheckItemStatus = "PASS" | "FAIL" | "REPAIR" | "NA" | "UNCHECKED";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export const STATUS_COLORS = {
  PASS:      { bg: "#22C55E", text: "white", label: "Pass" },
  FAIL:      { bg: "#EF4444", text: "white", label: "Fail" },
  REPAIR:    { bg: "#F59E0B", text: "white", label: "Repair" },
  NA:        { bg: "#9CA3AF", text: "white", label: "N/A" },
  UNCHECKED: { bg: "#E5E7EB", text: "#6B7280", label: "—" },
} as const;

export const CODE_YEAR_MAP: Record<string, number> = {
  "nec_2008": 2008,
  "nec_2011": 2011,
  "nec_2014": 2014,
  "nec_2017": 2017,
  "nec_2020": 2020,
  "nec_2023": 2023,
  "chicago": 2017,
};

export interface RoomConfigEntry {
  floor: number;
  rooms: { type: string; count: number; label: string }[];
}

export interface CheckItemTemplate {
  title: string;
  necReference?: string;
  sinceCode?: string;
  sectionName?: string;
  description?: string;
  sortOrder: number;
}

export interface EstimateLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface SyncQueueItem {
  localId?: number;
  type: string;
  entityId: string;
  data: Record<string, unknown>;
  timestamp: number;
  synced: boolean;
}
