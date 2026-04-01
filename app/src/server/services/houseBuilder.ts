import type { PrismaClient, HouseConfig } from "@prisma/client";
import type { CheckItemTemplate, RoomConfigEntry } from "@/types";
import { CODE_YEAR_MAP } from "@/types";

function isItemMandatory(selectedCode: string, sinceCode: string): boolean {
  if (sinceCode === "chicago") return selectedCode === "chicago";
  if (sinceCode === "N/A") return true;
  const selectedYear = CODE_YEAR_MAP[selectedCode] ?? 2017;
  const requiredYear = parseInt(sinceCode);
  return selectedYear >= requiredYear;
}

function getFloorLabel(floor: number, totalFloors: number): string {
  if (floor === 0) return "basement";
  if (floor === 1) return "1st_floor";
  if (floor === 2) return "2nd_floor";
  if (floor === 3) return "3rd_floor";
  return `${floor}th_floor`;
}

export async function buildHouseZones(
  db: PrismaClient,
  config: HouseConfig,
  inspectionId: string
) {
  const templates = await db.roomTemplate.findMany();
  const templateMap = new Map(templates.map((t) => [t.roomType, t]));
  const codeYear = config.codeYear;
  const roomConfig = config.roomConfig as unknown as RoomConfigEntry[];
  const zones: Array<{ id: string; roomLabel: string; checkItems: { id: string }[] }> = [];
  let sortOrder = 0;

  // Age-based additions
  const yearBuilt = config.yearBuilt;
  const addKnobTube = yearBuilt && yearBuilt < 1970;
  const addAluminum = yearBuilt && yearBuilt < 1980;
  const addAfciUpgrade = yearBuilt && yearBuilt < 2000;
  const addTamperResistant = yearBuilt && yearBuilt < 2008;

  // Helper to create zone with check items from template
  async function createZoneFromTemplate(
    roomType: string,
    roomLabel: string,
    floorLevel: string,
    extraItems: CheckItemTemplate[] = []
  ) {
    const template = templateMap.get(roomType);
    const templateItems: CheckItemTemplate[] = template
      ? (template.checkItems as unknown as CheckItemTemplate[])
      : [];

    const allItems = [...templateItems, ...extraItems];

    const zone = await db.zone.create({
      data: { inspectionId, floorLevel, roomType, roomLabel, sortOrder: sortOrder++ },
    });

    const checkItemData = allItems.map((item, idx) => ({
      zoneId: zone.id,
      title: item.title,
      necReference: item.necReference ?? null,
      sinceCode: item.sinceCode ?? null,
      sectionName: item.sectionName ?? null,
      description: item.description ?? null,
      isRecommendation: item.sinceCode ? !isItemMandatory(codeYear, item.sinceCode) : false,
      sortOrder: item.sortOrder ?? idx,
    }));

    await db.checkItem.createMany({ data: checkItemData });

    const checkItems = await db.checkItem.findMany({ where: { zoneId: zone.id }, select: { id: true } });
    zones.push({ id: zone.id, roomLabel, checkItems });
    return zone;
  }

  // Room counter for labeling
  const roomCounters: Record<string, number> = {};

  function getRoomLabel(type: string, baseLabel: string): string {
    roomCounters[type] = (roomCounters[type] ?? 0) + 1;
    if (roomCounters[type] === 1) return baseLabel;
    return `${baseLabel} #${roomCounters[type]}`;
  }

  // Per-floor rooms
  for (const floorConfig of roomConfig) {
    const floorLevel = getFloorLabel(floorConfig.floor, config.floors);
    for (const room of floorConfig.rooms) {
      for (let i = 0; i < room.count; i++) {
        const label = room.count > 1 ? `${room.label} #${i + 1}` : room.label;
        const extraItems: CheckItemTemplate[] = [];

        if (addKnobTube) {
          extraItems.push({ title: "Check for knob-and-tube wiring remnants", necReference: "NEC 394", sinceCode: "N/A", sectionName: "Age-Based", sortOrder: 999 });
        }
        if (addTamperResistant) {
          extraItems.push({ title: "Tamper-resistant receptacles recommended", necReference: "NEC 406.12", sinceCode: "2008", sectionName: "Recommendations", sortOrder: 998 });
        }

        await createZoneFromTemplate(room.type, label, floorLevel, extraItems);
      }
    }
  }

  // Basement
  if (config.hasBasement === "unfinished") {
    const extraItems: CheckItemTemplate[] = [];
    if (addKnobTube) extraItems.push({ title: "Check for knob-and-tube wiring remnants", necReference: "NEC 394", sinceCode: "N/A", sectionName: "Age-Based", sortOrder: 999 });
    await createZoneFromTemplate("basement_unfinished", "Unfinished Basement", "basement", extraItems);
  } else if (config.hasBasement === "finished") {
    await createZoneFromTemplate("living_room", "Finished Basement", "basement");
  }

  // Garage
  if (config.hasGarage !== "no") {
    const label = config.hasGarage === "attached" ? "Attached Garage" : "Detached Garage";
    await createZoneFromTemplate("garage", label, "garage");
  }

  // System zones (always present)
  await createZoneFromTemplate("service_entrance", "Service Entrance", "systems");

  // Main panel
  const mainPanelItems: CheckItemTemplate[] = [];
  if (addAluminum) {
    mainPanelItems.push({ title: "Check for aluminum wiring, proper AL/CU connectors", necReference: "NEC 110.14", sinceCode: "N/A", sectionName: "Age-Based", sortOrder: 998 });
  }
  await createZoneFromTemplate("main_panel", "Main Panel", "systems", mainPanelItems);

  // Sub-panels
  for (let i = 1; i <= config.subPanelCount; i++) {
    await createZoneFromTemplate("sub_panel", `Sub-Panel #${i}`, "systems");
  }

  // Smoke & CO
  await createZoneFromTemplate("smoke_co", "Smoke & CO Detectors", "systems");

  // Outdoor electrical
  if (config.hasOutdoorElectrical) {
    await createZoneFromTemplate("exterior", "Exterior / Outdoor", "exterior");
  }

  // Chicago conduit zone
  if (codeYear === "chicago") {
    await createZoneFromTemplate("conduit", "Conduit & Raceway", "systems");
  }

  // HVAC
  if (config.hvacType && config.hvacType !== "none") {
    await createZoneFromTemplate("hvac", "HVAC Electrical", "systems");
  }

  return zones;
}
