"use client";
import { use } from "react";
import { trpc } from "@/lib/trpc";
import { ZoneCard } from "@/components/inspector/ZoneCard";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import type { CheckItemStatus } from "@/types";

export default function ZonesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: zones, isLoading } = trpc.zone.byInspection.useQuery(id);

  const total = zones?.flatMap((z) => z.checkItems).length ?? 0;
  const checked = zones?.flatMap((z) => z.checkItems).filter((i) => i.status !== "UNCHECKED").length ?? 0;
  const progress = total > 0 ? Math.round((checked / total) * 100) : 0;

  return (
    <div className="p-4 pt-5">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Inspection</h1>
        <Link href={`/inspect/${id}/summary`}>
          <Button variant="outline" size="sm" className="text-xs">
            Summary <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        </Link>
      </div>

      {/* Progress */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
          <span className="text-sm font-bold text-orange-600">{progress}%</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-orange-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
        <p className="text-xs text-gray-400 mt-1">{checked} of {total} items checked</p>
      </div>

      {isLoading ? (
        <div className="text-gray-400 text-sm text-center py-8">Loading zones...</div>
      ) : (
        <div className="space-y-3">
          {zones?.map((zone) => (
            <ZoneCard key={zone.id} zone={zone as any} inspectionId={id} />
          ))}
        </div>
      )}

      {progress === 100 && (
        <div className="mt-4">
          <Link href={`/inspect/${id}/summary`}>
            <Button className="w-full bg-green-600 hover:bg-green-700 min-h-[48px]">
              <CheckCircle2 className="w-5 h-5 mr-2" />All Done — View Summary
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
