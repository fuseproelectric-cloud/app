import { NextRequest, NextResponse } from "next/server";
import { db } from "@/server/db";
import sharp from "sharp";

export async function GET(req: NextRequest) {
  const inspectionId = req.nextUrl.searchParams.get("id");
  if (!inspectionId) return new NextResponse("Missing id", { status: 400 });

  const inspection = await db.inspection.findUnique({
    where: { id: inspectionId },
    include: {
      zones: {
        include: { checkItems: { include: { photos: { select: { id: true, fileUrl: true } } }, orderBy: { sortOrder: "asc" } } },
        orderBy: { sortOrder: "asc" },
      },
      estimate: true,
      workOrder: true,
      inspector: { select: { name: true } },
    },
  });

  if (!inspection) return new NextResponse("Not found", { status: 404 });

  // Pre-compress all photos to small base64 JPEGs
  async function compressPhoto(url: string): Promise<string | null> {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) return null;
      const buf = Buffer.from(await res.arrayBuffer());
      const compressed = await sharp(buf)
        .resize(320, 240, { fit: "cover" })
        .jpeg({ quality: 60 })
        .toBuffer();
      return `data:image/jpeg;base64,${compressed.toString("base64")}`;
    } catch {
      return null;
    }
  }

  // Build map of photo id → base64
  const photoMap = new Map<string, string>();
  const allPhotos = inspection.zones.flatMap(z => z.checkItems.flatMap(i => i.photos));
  await Promise.all(allPhotos.map(async (p) => {
    const b64 = await compressPhoto(p.fileUrl);
    if (b64) photoMap.set(p.id, b64);
  }));

  const wo = inspection.workOrder;

  const totalItems = inspection.zones.flatMap((z) => z.checkItems).length;
  const passCount = inspection.zones.flatMap((z) => z.checkItems).filter((i) => i.status === "PASS").length;
  const failCount = inspection.zones.flatMap((z) => z.checkItems).filter((i) => i.status === "FAIL").length;
  const repairCount = inspection.zones.flatMap((z) => z.checkItems).filter((i) => i.status === "REPAIR").length;
  const naCount = inspection.zones.flatMap((z) => z.checkItems).filter((i) => i.status === "NA").length;

  const estimate = inspection.estimate
    ? (inspection.estimate.lineItems as { description: string; quantity: number; unitPrice: number; total: number }[])
    : null;

  const statusBadge = (status: string) => {
    const map: Record<string, { bg: string; label: string }> = {
      PASS:      { bg: "#22C55E", label: "PASS" },
      FAIL:      { bg: "#EF4444", label: "FAIL" },
      REPAIR:    { bg: "#F59E0B", label: "REPAIR" },
      NA:        { bg: "#9CA3AF", label: "N/A" },
      UNCHECKED: { bg: "#D1D5DB", label: "—" },
    };
    const s = map[status] ?? map["UNCHECKED"];
    return `<span class="badge" style="background:${s.bg};">${s.label}</span>`;
  };

  const priorityBadge = (priority: string | null) => {
    if (!priority) return "";
    const map: Record<string, string> = {
      CRITICAL: "#7C3AED",
      HIGH:     "#DC2626",
      MEDIUM:   "#D97706",
      LOW:      "#6B7280",
    };
    return `<span class="badge" style="background:${map[priority] ?? "#6B7280"};">${priority}</span>`;
  };

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Inspection Report — ${wo.address}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; font-size: 13px; color: #1a1a1a; background: #fff; }

    /* Cover */
    .cover { padding: 60px 48px; background: #1e3a5f; color: white; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; page-break-after: always; }
    .cover-eyebrow { font-size: 12px; letter-spacing: 2px; text-transform: uppercase; opacity: 0.6; margin-bottom: 16px; }
    .cover h1 { font-size: 34px; font-weight: bold; line-height: 1.2; margin-bottom: 6px; }
    .cover-city { font-size: 18px; opacity: 0.8; margin-bottom: 32px; }
    .cover-meta { display: flex; flex-direction: column; gap: 6px; font-size: 14px; opacity: 0.85; }
    .cover-meta span::before { content: attr(data-label) ": "; opacity: 0.6; }
    .cover-logo { margin-bottom: 48px; font-size: 22px; font-weight: bold; letter-spacing: 1px; }
    .cover-logo span { opacity: 0.5; font-weight: normal; }

    /* Summary bar */
    .summary-bar { display: flex; gap: 0; border-bottom: 3px solid #1e3a5f; }
    .summary-cell { flex: 1; padding: 20px 16px; text-align: center; border-right: 1px solid #e5e7eb; }
    .summary-cell:last-child { border-right: none; }
    .summary-cell .num { font-size: 32px; font-weight: bold; }
    .summary-cell .lbl { font-size: 11px; color: #666; margin-top: 2px; text-transform: uppercase; letter-spacing: 0.5px; }
    .num-pass { color: #16A34A; }
    .num-fail { color: #DC2626; }
    .num-repair { color: #D97706; }
    .num-na { color: #9CA3AF; }
    .num-total { color: #1e3a5f; }

    /* Zone section */
    .zone-section { margin: 0; page-break-inside: avoid; }
    .zone-header { background: #1e3a5f; color: white; padding: 10px 24px; display: flex; align-items: center; justify-content: space-between; }
    .zone-header h2 { font-size: 14px; font-weight: bold; }
    .zone-header .zone-stats { font-size: 11px; opacity: 0.75; }
    .zone-items { padding: 0 24px; }

    /* Check item row */
    .check-item { display: flex; align-items: flex-start; gap: 12px; padding: 10px 0; border-bottom: 1px solid #f0f0f0; }
    .check-item:last-child { border-bottom: none; }
    .check-item-status { flex-shrink: 0; width: 64px; text-align: center; padding-top: 1px; }
    .check-item-body { flex: 1; }
    .check-item-title { font-size: 13px; font-weight: 600; color: #111; }
    .check-item-meta { font-size: 11px; color: #888; margin-top: 2px; }
    .check-item-comment { font-size: 12px; color: #555; margin-top: 4px; background: #fafafa; border-left: 3px solid #d1d5db; padding: 4px 8px; border-radius: 0 4px 4px 0; font-style: italic; }
    .check-item-comment.fail-comment { border-color: #FCA5A5; background: #FFF5F5; }
    .check-item-comment.repair-comment { border-color: #FCD34D; background: #FFFBEB; }

    /* Badges */
    .badge { display: inline-block; padding: 2px 7px; border-radius: 3px; font-size: 10px; font-weight: bold; color: white; }

    /* Estimate */
    .est-section { padding: 24px; page-break-inside: avoid; }
    .est-title { font-size: 16px; font-weight: bold; color: #1e3a5f; border-bottom: 2px solid #1e3a5f; padding-bottom: 6px; margin-bottom: 16px; }
    .est-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .est-table th { background: #1e3a5f; color: white; padding: 8px 12px; text-align: left; }
    .est-table td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; }
    .est-table tr:nth-child(even) td { background: #f9fafb; }
    .total-row td { font-weight: bold; background: #EFF6FF !important; color: #1e3a5f; font-size: 14px; }

    /* Disclaimer */
    .item-photos { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .item-photo { width: 140px; height: 105px; object-fit: cover; border-radius: 4px; border: 1px solid #ddd; }
    .disclaimer { padding: 20px 24px; background: #f9fafb; border-top: 1px solid #e5e7eb; font-size: 11px; color: #777; }

    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>

<!-- Cover Page -->
<div class="cover">
  <div class="cover-logo">EasyHS <span>Field Service</span></div>
  <div class="cover-eyebrow">Electrical Inspection Report</div>
  <h1>${wo.address}</h1>
  <div class="cover-city">${wo.city}, ${wo.state}${wo.zipCode ? " " + wo.zipCode : ""}</div>
  <div class="cover-meta">
    <span data-label="Client">${wo.clientName}</span>
    ${wo.clientPhone ? `<span data-label="Phone">${wo.clientPhone}</span>` : ""}
    ${wo.clientEmail ? `<span data-label="Email">${wo.clientEmail}</span>` : ""}
    <span data-label="Inspector">${inspection.inspector.name}</span>
    <span data-label="Date">${inspection.completedAt ? new Date(inspection.completedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</span>
  </div>
</div>

<!-- Summary Bar -->
<div class="summary-bar">
  <div class="summary-cell"><div class="num num-total">${totalItems}</div><div class="lbl">Total Items</div></div>
  <div class="summary-cell"><div class="num num-pass">${passCount}</div><div class="lbl">Pass</div></div>
  <div class="summary-cell"><div class="num num-fail">${failCount}</div><div class="lbl">Fail</div></div>
  <div class="summary-cell"><div class="num num-repair">${repairCount}</div><div class="lbl">Repair</div></div>
  <div class="summary-cell"><div class="num num-na">${naCount}</div><div class="lbl">N/A</div></div>
</div>

<!-- Zones -->
${inspection.zones.map((zone) => {
  const zoneTotal = zone.checkItems.length;
  const zonePass = zone.checkItems.filter((i) => i.status === "PASS").length;
  const zoneFail = zone.checkItems.filter((i) => i.status === "FAIL").length;
  const zoneRepair = zone.checkItems.filter((i) => i.status === "REPAIR").length;

  return `
<div class="zone-section">
  <div class="zone-header">
    <h2>${zone.roomLabel}${zone.floorLevel && zone.floorLevel !== "N/A" ? ` — ${zone.floorLevel}` : ""}</h2>
    <div class="zone-stats">${zonePass} pass · ${zoneFail} fail · ${zoneRepair} repair · ${zoneTotal} total</div>
  </div>
  <div class="zone-items">
    ${zone.checkItems.map((item) => `
    <div class="check-item">
      <div class="check-item-status">
        ${statusBadge(item.status)}
        ${item.priority && item.status === "FAIL" ? `<br/><span style="margin-top:3px;display:inline-block;">${priorityBadge(item.priority)}</span>` : ""}
      </div>
      <div class="check-item-body">
        <div class="check-item-title">${item.title}</div>
        ${item.necReference || item.isRecommendation ? `<div class="check-item-meta">${item.necReference ? item.necReference : ""}${item.isRecommendation ? " · Recommendation" : ""}</div>` : ""}
        ${item.comment ? `<div class="check-item-comment ${item.status === "FAIL" ? "fail-comment" : item.status === "REPAIR" ? "repair-comment" : ""}">${item.comment}</div>` : ""}
        ${item.photos && item.photos.length > 0 ? `
        <div class="item-photos">
          ${item.photos.map((p: { id: string; fileUrl: string }) => {
            const src = photoMap.get(p.id);
            return src ? `<img src="${src}" class="item-photo" />` : "";
          }).join("")}
        </div>` : ""}
      </div>
    </div>
    `).join("")}
  </div>
</div>`;
}).join("")}

<!-- Estimate -->
${estimate ? `
<div class="est-section">
  <div class="est-title">Repair Estimate</div>
  <table class="est-table">
    <thead>
      <tr><th>Description</th><th style="width:60px;text-align:center;">Qty</th><th style="width:100px;text-align:right;">Unit Price</th><th style="width:100px;text-align:right;">Total</th></tr>
    </thead>
    <tbody>
      ${estimate.map((li) => `
      <tr>
        <td>${li.description}</td>
        <td style="text-align:center;">${li.quantity}</td>
        <td style="text-align:right;">$${li.unitPrice.toFixed(2)}</td>
        <td style="text-align:right;">$${li.total.toFixed(2)}</td>
      </tr>`).join("")}
      <tr class="total-row">
        <td colspan="3">Total</td>
        <td style="text-align:right;">$${inspection.estimate!.totalAmount.toFixed(2)}</td>
      </tr>
    </tbody>
  </table>
</div>` : ""}

<div class="disclaimer">
  <strong>Disclaimer:</strong> This report reflects electrical conditions observed at the time of inspection only. It does not guarantee compliance with all applicable codes or the absence of hidden defects. All corrections should be performed by a licensed electrician.
  <br/>EasyHS Field Service · Chicago, IL · easyhs.us
</div>

</body>
</html>`;

  return new NextResponse(html, { headers: { "Content-Type": "text/html" } });
}
