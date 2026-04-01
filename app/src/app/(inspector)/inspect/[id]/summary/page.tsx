"use client";
import { use, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, XCircle, Wrench, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function InspectionSummaryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: inspection, isLoading } = trpc.inspection.byId.useQuery(id);
  const completeMutation = trpc.inspection.complete.useMutation();
  const [completing, setCompleting] = useState(false);

  async function handleComplete() {
    setCompleting(true);
    try {
      await completeMutation.mutateAsync(id);
      toast.success("Inspection completed!");
      router.push("/jobs");
    } catch {
      toast.error("Failed to complete inspection");
    } finally {
      setCompleting(false);
    }
  }

  if (isLoading) return <div className="p-4 text-gray-400 text-sm">Loading...</div>;
  if (!inspection) return <div className="p-4 text-red-500 text-sm">Not found</div>;

  const allItems = inspection.zones.flatMap((z) => z.checkItems);
  const total = allItems.length;
  const checked = allItems.filter((i) => i.status !== "UNCHECKED").length;
  const passes = allItems.filter((i) => i.status === "PASS").length;
  const fails = allItems.filter((i) => i.status === "FAIL").length;
  const repairs = allItems.filter((i) => i.status === "REPAIR").length;
  const nas = allItems.filter((i) => i.status === "NA").length;
  const isComplete = checked === total;

  return (
    <div className="p-4 pt-5 pb-8">
      <div className="flex items-center gap-3 mb-5">
        <Link href={`/inspect/${id}/zones`}>
          <Button variant="ghost" size="sm" className="p-1 h-8 w-8"><ArrowLeft className="w-5 h-5" /></Button>
        </Link>
        <h1 className="text-xl font-bold">Summary</h1>
      </div>

      {/* Score */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 text-center mb-4">
        <div className="text-5xl font-bold text-orange-600">{Math.round((passes / Math.max(total - nas, 1)) * 100)}%</div>
        <p className="text-sm text-gray-500 mt-1">Score ({checked}/{total} checked)</p>
        <div className="h-2 bg-gray-100 rounded-full mt-3 overflow-hidden">
          <div className="h-full bg-orange-500 rounded-full" style={{ width: `${total > 0 ? (checked / total) * 100 : 0}%` }} />
        </div>
      </div>

      {/* Counts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        {[
          { label: "Pass", count: passes, color: "bg-green-50 text-green-700", icon: CheckCircle2 },
          { label: "Fail", count: fails, color: "bg-red-50 text-red-700", icon: XCircle },
          { label: "Repair", count: repairs, color: "bg-amber-50 text-amber-700", icon: Wrench },
          { label: "N/A", count: nas, color: "bg-gray-50 text-gray-500", icon: AlertCircle },
        ].map(({ label, count, color, icon: Icon }) => (
          <div key={label} className={`${color} rounded-xl p-4 text-center`}>
            <Icon className="w-5 h-5 mx-auto mb-1" />
            <p className="text-2xl font-bold">{count}</p>
            <p className="text-xs font-medium">{label}</p>
          </div>
        ))}
      </div>

      {/* Zones */}
      <div className="space-y-2 mb-5">
        {inspection.zones.map((zone) => {
          const zTotal = zone.checkItems.length;
          const zChecked = zone.checkItems.filter((i) => i.status !== "UNCHECKED").length;
          const zFails = zone.checkItems.filter((i) => i.status === "FAIL").length;
          return (
            <Link key={zone.id} href={`/inspect/${id}/zones/${zone.id}`}>
              <div className="bg-white rounded-lg p-3 flex items-center justify-between border border-gray-100 shadow-sm">
                <p className="text-sm font-medium">{zone.roomLabel}</p>
                <div className="flex items-center gap-2">
                  {zFails > 0 && <span className="text-xs bg-red-100 text-red-600 px-1.5 rounded">{zFails} fail</span>}
                  <span className="text-xs text-gray-400">{zChecked}/{zTotal}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {!inspection.completedAt && (
        <Button
          onClick={handleComplete}
          disabled={completing || !isComplete}
          className="w-full min-h-[48px] bg-green-600 hover:bg-green-700 text-base"
        >
          {completing ? "Completing..." : isComplete ? "Complete Inspection" : `${total - checked} items unchecked`}
        </Button>
      )}

      {inspection.completedAt && (
        <div className="bg-green-50 rounded-xl p-4 text-center text-green-700">
          <CheckCircle2 className="w-8 h-8 mx-auto mb-1" />
          <p className="font-semibold">Inspection Complete</p>
        </div>
      )}
    </div>
  );
}
