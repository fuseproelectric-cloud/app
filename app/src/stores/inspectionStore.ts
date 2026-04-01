import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CheckItemUpdate {
  id: string;
  status: string;
  comment?: string;
  priority?: string;
}

interface InspectionStore {
  currentInspectionId: string | null;
  currentWorkOrderId: string | null;
  localUpdates: Record<string, CheckItemUpdate>;
  setCurrentInspection: (inspectionId: string, workOrderId: string) => void;
  updateItem: (update: CheckItemUpdate) => void;
  clearUpdates: () => void;
  clearCurrent: () => void;
}

export const useInspectionStore = create<InspectionStore>()(
  persist(
    (set) => ({
      currentInspectionId: null,
      currentWorkOrderId: null,
      localUpdates: {},

      setCurrentInspection: (inspectionId, workOrderId) =>
        set({ currentInspectionId: inspectionId, currentWorkOrderId: workOrderId }),

      updateItem: (update) =>
        set((state) => ({
          localUpdates: { ...state.localUpdates, [update.id]: update },
        })),

      clearUpdates: () => set({ localUpdates: {} }),
      clearCurrent: () => set({ currentInspectionId: null, currentWorkOrderId: null, localUpdates: {} }),
    }),
    { name: "inspection-store" }
  )
);
