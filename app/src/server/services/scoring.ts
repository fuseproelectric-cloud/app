import type { Zone, CheckItem } from "@prisma/client";

type ZoneWithItems = Zone & { checkItems: CheckItem[] };

export function calculateScore(zones: ZoneWithItems[]) {
  const allItems = zones.flatMap((z) => z.checkItems);
  const checked = allItems.filter((i) => i.status !== "UNCHECKED");

  const passCount = allItems.filter((i) => i.status === "PASS").length;
  const failCount = allItems.filter((i) => i.status === "FAIL").length;
  const repairCount = allItems.filter((i) => i.status === "REPAIR").length;
  const naCount = allItems.filter((i) => i.status === "NA").length;
  const totalItems = allItems.length;

  // Score: pass / (total - na) items
  const scoreable = totalItems - naCount;
  const scorePercent = scoreable > 0 ? Math.round((passCount / scoreable) * 100) : 100;

  return { totalItems, passCount, failCount, repairCount, naCount, scorePercent };
}
