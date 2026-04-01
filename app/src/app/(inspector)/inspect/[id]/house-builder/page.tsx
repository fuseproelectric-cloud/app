"use client";
import { use, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { ChevronRight, Plus, Trash2 } from "lucide-react";

interface RoomEntry { type: string; count: number; label: string }
interface FloorConfig { floor: number; rooms: RoomEntry[] }

const ROOM_TYPES = [
  { value: "kitchen", label: "Kitchen" },
  { value: "bathroom", label: "Bathroom" },
  { value: "bedroom", label: "Bedroom" },
  { value: "living_room", label: "Living Room" },
  { value: "dining_room", label: "Dining Room" },
  { value: "hallway", label: "Hallway" },
  { value: "laundry", label: "Laundry" },
  { value: "office", label: "Office" },
];

export default function HouseBuilderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const workOrderId = searchParams.get("workOrderId") ?? id;

  const [homeType, setHomeType] = useState("single_family");
  const [floors, setFloors] = useState(1);
  const [hasBasement, setHasBasement] = useState("no");
  const [hasGarage, setHasGarage] = useState("no");
  const [yearBuilt, setYearBuilt] = useState<string>("");
  const [serviceAmps, setServiceAmps] = useState(200);
  const [codeYear, setCodeYear] = useState("chicago");
  const [subPanelCount, setSubPanelCount] = useState(0);
  const [hvacType, setHvacType] = useState("central_ac");
  const [hasOutdoorElectrical, setHasOutdoorElectrical] = useState(false);
  const [hasSumpPump, setHasSumpPump] = useState(false);
  const [hasEvCharger, setHasEvCharger] = useState(false);
  const [floorConfigs, setFloorConfigs] = useState<FloorConfig[]>([
    { floor: 1, rooms: [{ type: "kitchen", count: 1, label: "Kitchen" }] }
  ]);

  const saveConfig = trpc.auth.houseConfig.useMutation();
  const startInspection = trpc.inspection.start.useMutation();
  const buildZones = trpc.inspection.buildZones.useMutation();

  function addRoom(floorIdx: number) {
    setFloorConfigs((prev) => {
      const updated = [...prev];
      updated[floorIdx] = {
        ...updated[floorIdx],
        rooms: [...updated[floorIdx].rooms, { type: "bedroom", count: 1, label: "Bedroom" }],
      };
      return updated;
    });
  }

  function removeRoom(floorIdx: number, roomIdx: number) {
    setFloorConfigs((prev) => {
      const updated = [...prev];
      updated[floorIdx] = {
        ...updated[floorIdx],
        rooms: updated[floorIdx].rooms.filter((_, i) => i !== roomIdx),
      };
      return updated;
    });
  }

  function updateRoom(floorIdx: number, roomIdx: number, key: keyof RoomEntry, value: string | number) {
    setFloorConfigs((prev) => {
      const updated = [...prev];
      const rooms = [...updated[floorIdx].rooms];
      rooms[roomIdx] = { ...rooms[roomIdx], [key]: value };
      if (key === "type") {
        const found = ROOM_TYPES.find((r) => r.value === value);
        if (found) rooms[roomIdx].label = found.label;
      }
      updated[floorIdx] = { ...updated[floorIdx], rooms };
      return updated;
    });
  }

  async function handleStart() {
    try {
      const config = {
        workOrderId,
        homeType,
        floors,
        hasBasement,
        hasAttic: "no",
        hasGarage,
        yearBuilt: yearBuilt ? parseInt(yearBuilt) : null,
        serviceAmps,
        codeYear,
        roomConfig: floorConfigs,
        mainPanelLocation: hasBasement !== "no" ? "basement" : "1st_floor",
        subPanelCount,
        hvacType,
        hasOutdoorElectrical,
        hasSumpPump,
        hasEvCharger,
      };

      await saveConfig.mutateAsync(config);
      const inspection = await startInspection.mutateAsync({ workOrderId });
      await buildZones.mutateAsync({ inspectionId: inspection.id, workOrderId });

      router.push(`/inspect/${inspection.id}/zones`);
    } catch (e: any) {
      toast.error(e.message ?? "Failed to start inspection");
    }
  }

  const isLoading = saveConfig.isPending || startInspection.isPending || buildZones.isPending;

  return (
    <div className="p-4 pt-5 pb-8 max-w-lg mx-auto">
      <h1 className="text-xl font-bold mb-1">House Setup</h1>
      <p className="text-sm text-gray-500 mb-5">Configure the property to generate the checklist</p>

      <div className="space-y-5">
        {/* Home Type */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-3">
          <h2 className="font-semibold text-sm text-gray-700">Property</h2>
          <div className="space-y-1">
            <Label className="text-xs">Home Type</Label>
            <Select value={homeType} onValueChange={(v) => setHomeType(v ?? "single_family")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="single_family">Single Family</SelectItem>
                <SelectItem value="two_flat">Two Flat</SelectItem>
                <SelectItem value="three_flat">Three Flat</SelectItem>
                <SelectItem value="condo">Condo</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Year Built</Label>
              <Input type="number" value={yearBuilt} onChange={(e) => setYearBuilt(e.target.value)} placeholder="e.g. 1965" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Service Amps</Label>
              <Select value={String(serviceAmps)} onValueChange={(v) => setServiceAmps(parseInt(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="100">100A</SelectItem>
                  <SelectItem value="200">200A</SelectItem>
                  <SelectItem value="400">400A</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Code Year</Label>
            <Select value={codeYear} onValueChange={(v) => setCodeYear(v ?? "chicago")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="chicago">Chicago (NEC 2017 base)</SelectItem>
                <SelectItem value="nec_2023">NEC 2023</SelectItem>
                <SelectItem value="nec_2020">NEC 2020</SelectItem>
                <SelectItem value="nec_2017">NEC 2017</SelectItem>
                <SelectItem value="nec_2014">NEC 2014</SelectItem>
                <SelectItem value="nec_2011">NEC 2011</SelectItem>
                <SelectItem value="nec_2008">NEC 2008</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Structure */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-3">
          <h2 className="font-semibold text-sm text-gray-700">Structure</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Floors</Label>
              <Select value={String(floors)} onValueChange={(v) => {
                const n = parseInt(v);
                setFloors(n);
                setFloorConfigs(Array.from({ length: n }, (_, i) => floorConfigs[i] ?? { floor: i + 1, rooms: [] }));
              }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[1,2,3,4].map((n) => <SelectItem key={n} value={String(n)}>{n} Floor{n > 1 ? "s" : ""}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Basement</Label>
              <Select value={hasBasement} onValueChange={(v) => setHasBasement(v ?? "no")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="no">None</SelectItem>
                  <SelectItem value="unfinished">Unfinished</SelectItem>
                  <SelectItem value="finished">Finished</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Garage</Label>
              <Select value={hasGarage} onValueChange={(v) => setHasGarage(v ?? "no")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="no">None</SelectItem>
                  <SelectItem value="attached">Attached</SelectItem>
                  <SelectItem value="detached">Detached</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Sub-Panels</Label>
              <Select value={String(subPanelCount)} onValueChange={(v) => setSubPanelCount(parseInt(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[0,1,2,3].map((n) => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">HVAC</Label>
            <Select value={hvacType} onValueChange={(v) => setHvacType(v ?? "central_ac")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="central_ac">Central AC</SelectItem>
                <SelectItem value="mini_split">Mini Split</SelectItem>
                <SelectItem value="boiler">Boiler</SelectItem>
                <SelectItem value="none">None</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            {[
              { key: "hasOutdoorElectrical", label: "Outdoor Electrical", val: hasOutdoorElectrical, set: setHasOutdoorElectrical },
              { key: "hasSumpPump", label: "Sump Pump", val: hasSumpPump, set: setHasSumpPump },
              { key: "hasEvCharger", label: "EV Charger", val: hasEvCharger, set: setHasEvCharger },
            ].map(({ key, label, val, set }) => (
              <div key={key} className="flex items-center gap-2">
                <Checkbox id={key} checked={val} onCheckedChange={(c) => set(c === true)} />
                <Label htmlFor={key} className="text-xs cursor-pointer">{label}</Label>
              </div>
            ))}
          </div>
        </div>

        {/* Rooms per floor */}
        {floorConfigs.map((fc, fi) => (
          <div key={fc.floor} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm text-gray-700">Floor {fc.floor} Rooms</h2>
              <Button variant="outline" size="sm" onClick={() => addRoom(fi)} className="h-7 text-xs">
                <Plus className="w-3 h-3 mr-1" />Add Room
              </Button>
            </div>
            {fc.rooms.map((room, ri) => (
              <div key={ri} className="flex gap-2 items-end">
                <div className="flex-1 space-y-1">
                  <Label className="text-xs">Type</Label>
                  <Select value={room.type} onValueChange={(v) => updateRoom(fi, ri, "type", v)}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ROOM_TYPES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-16 space-y-1">
                  <Label className="text-xs">Count</Label>
                  <Input type="number" min={1} max={10} value={room.count} onChange={(e) => updateRoom(fi, ri, "count", parseInt(e.target.value))} className="h-8 text-xs text-center" />
                </div>
                <Button variant="ghost" size="sm" onClick={() => removeRoom(fi, ri)} className="h-8 w-8 p-0 text-gray-400">
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>
        ))}

        <Button onClick={handleStart} disabled={isLoading} className="w-full bg-orange-600 hover:bg-orange-500 min-h-[48px] text-base">
          {isLoading ? "Setting up..." : "Start Inspection"}
          {!isLoading && <ChevronRight className="w-5 h-5 ml-1" />}
        </Button>
      </div>
    </div>
  );
}
