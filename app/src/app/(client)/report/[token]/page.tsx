import { db } from "@/server/db";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { Download } from "lucide-react";

export default async function ClientReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const inspection = await db.inspection.findUnique({
    where: { clientToken: token },
    include: {
      zones: {
        include: { checkItems: { include: { photos: true }, orderBy: { sortOrder: "asc" } } },
        orderBy: { sortOrder: "asc" },
      },
      estimate: true,
      workOrder: { select: { clientName: true, address: true, city: true, state: true } },
      inspector: { select: { name: true } },
    },
  });

  if (!inspection) notFound();

  const wo = inspection.workOrder;
  const estimate = inspection.estimate
    ? (inspection.estimate.lineItems as { description: string; quantity: number; unitPrice: number; total: number }[])
    : null;

  const allItems = inspection.zones.flatMap((z) => z.checkItems);
  const passCount  = allItems.filter((i) => i.status === "PASS").length;
  const failCount  = allItems.filter((i) => i.status === "FAIL").length;
  const repairCount = allItems.filter((i) => i.status === "REPAIR").length;
  const naCount    = allItems.filter((i) => i.status === "NA").length;

  const STATUS_STYLE: Record<string, { dot: string; badge: string; label: string; row: string }> = {
    PASS:      { dot: "●", badge: "bg-green-100 text-green-700",  label: "PASS",   row: "" },
    FAIL:      { dot: "✕", badge: "bg-red-100 text-red-700",     label: "FAIL",   row: "bg-red-50" },
    REPAIR:    { dot: "⚒", badge: "bg-amber-100 text-amber-700", label: "REPAIR", row: "bg-amber-50" },
    NA:        { dot: "—", badge: "bg-gray-100 text-gray-500",   label: "N/A",    row: "" },
    UNCHECKED: { dot: "○", badge: "bg-gray-100 text-gray-400",   label: "—",      row: "" },
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-slate-900 text-white px-4 py-6">
        <div className="max-w-2xl mx-auto">
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Electrical Inspection Report</p>
          <h1 className="text-xl font-bold">{wo.address}</h1>
          <p className="text-slate-300 text-sm">{wo.city}, {wo.state}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-slate-400">
            <span>Client: {wo.clientName}</span>
            <span>Inspector: {inspection.inspector.name}</span>
            {inspection.completedAt && <span>{format(new Date(inspection.completedAt), "MMM d, yyyy")}</span>}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-4 space-y-4">
        {/* Download */}
        {inspection.pdfUrl && (
          <a href={inspection.pdfUrl} download className="flex items-center justify-center gap-2 bg-orange-600 text-white rounded-xl py-3 font-medium hover:bg-orange-500 transition-colors">
            <Download className="w-4 h-4" /> Download PDF Report
          </a>
        )}

        {/* Summary */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Summary</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl bg-green-50 py-4">
              <p className="text-3xl font-bold text-green-600">{passCount}</p>
              <p className="text-xs text-green-700 font-semibold mt-1">Pass</p>
            </div>
            <div className="rounded-xl bg-red-50 py-4">
              <p className="text-3xl font-bold text-red-600">{failCount}</p>
              <p className="text-xs text-red-700 font-semibold mt-1">Fail</p>
            </div>
            <div className="rounded-xl bg-amber-50 py-4">
              <p className="text-3xl font-bold text-amber-600">{repairCount}</p>
              <p className="text-xs text-amber-700 font-semibold mt-1">Repair</p>
            </div>
            <div className="rounded-xl bg-gray-50 py-4">
              <p className="text-3xl font-bold text-gray-400">{naCount}</p>
              <p className="text-xs text-gray-500 font-semibold mt-1">N/A</p>
            </div>
          </div>
        </div>

        {/* Zones */}
        {inspection.zones.map((zone) => {
          const items = zone.checkItems;
          const zFail   = items.filter((i) => i.status === "FAIL").length;
          const zRepair = items.filter((i) => i.status === "REPAIR").length;
          const zPass   = items.filter((i) => i.status === "PASS").length;

          return (
            <div key={zone.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Zone header */}
              <div className="px-4 py-3 bg-slate-800 text-white flex items-center justify-between">
                <span className="font-semibold text-sm">{zone.roomLabel}</span>
                <div className="flex gap-3 text-xs">
                  {zFail   > 0 && <span className="text-red-300 font-bold">{zFail} fail</span>}
                  {zRepair > 0 && <span className="text-amber-300 font-bold">{zRepair} repair</span>}
                  {zPass   > 0 && <span className="text-green-300">{zPass} pass</span>}
                </div>
              </div>

              {/* Items */}
              <div className="divide-y divide-gray-100">
                {items.map((item) => {
                  const s = STATUS_STYLE[item.status] ?? STATUS_STYLE["UNCHECKED"];
                  return (
                    <div key={item.id} className={`px-4 py-3 flex gap-3 items-start ${s.row}`}>
                      {/* Status badge */}
                      <span className={`inline-flex items-center justify-center rounded px-2 py-0.5 text-xs font-bold flex-shrink-0 mt-0.5 ${s.badge}`}>
                        {s.label}
                      </span>
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800">{item.title}</p>
                        {item.necReference && (
                          <p className="text-xs text-gray-400 mt-0.5">{item.necReference}</p>
                        )}
                        {item.comment && (
                          <p className="text-xs text-gray-600 mt-1.5 italic border-l-2 border-gray-200 pl-2">{item.comment}</p>
                        )}
                        {item.photos.length > 0 && (
                          <div className="grid grid-cols-3 gap-2 mt-2">
                            {item.photos.map((p) => (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img key={p.id} src={p.fileUrl} alt="" className="w-full aspect-square rounded-lg object-cover border border-gray-200" />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Estimate */}
        {estimate && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gray-50 px-4 py-3">
              <h2 className="font-semibold text-gray-700">Repair Estimate</h2>
            </div>
            <div className="p-4 space-y-2">
              {estimate.map((li, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="text-gray-700">{li.description} × {li.quantity}</span>
                  <span className="font-medium">${li.total.toFixed(2)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold pt-2 border-t border-gray-100 text-base">
                <span>Total</span>
                <span>${inspection.estimate!.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}

        <p className="text-xs text-gray-400 text-center pb-4">
          EasyHS Field Service · Chicago, IL · easyhs.us<br />
          This report reflects conditions observed at the time of inspection.
        </p>
      </div>
    </div>
  );
}
