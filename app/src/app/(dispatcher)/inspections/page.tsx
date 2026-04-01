"use client";
import { trpc } from "@/lib/trpc";
import Link from "next/link";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Clock } from "lucide-react";

export default function InspectionsPage() {
  const { data, isLoading } = trpc.inspection.list.useQuery({ limit: 100, offset: 0 });

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Inspections</h1>
      {isLoading ? (
        <div className="text-gray-400 text-sm">Loading...</div>
      ) : data?.items.length === 0 ? (
        <div className="text-center py-16 text-gray-400">No inspections yet</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data?.items.map((ins) => (
            <Link key={ins.id} href={`/work-orders/${ins.workOrderId}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-sm">{ins.workOrder.clientName}</p>
                      <p className="text-xs text-gray-500">{ins.workOrder.address}</p>
                    </div>
                    {ins.completedAt ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <Clock className="w-5 h-5 text-yellow-500" />
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-3">
                    <div className="text-center">
                      <p className="text-xl font-bold text-orange-600">{ins.scorePercent ?? 0}%</p>
                      <p className="text-xs text-gray-400">Score</p>
                    </div>
                    <div className="flex-1 grid grid-cols-3 gap-1 text-center text-xs">
                      <div><p className="font-bold text-green-600">{ins.passCount}</p><p className="text-gray-400">Pass</p></div>
                      <div><p className="font-bold text-red-500">{ins.failCount}</p><p className="text-gray-400">Fail</p></div>
                      <div><p className="font-bold text-amber-500">{ins.repairCount}</p><p className="text-gray-400">Repair</p></div>
                    </div>
                  </div>
                  {ins.inspector && <p className="text-xs text-gray-400 mt-2">Inspector: {ins.inspector.name}</p>}
                  <p className="text-xs text-gray-300 mt-1">{format(new Date(ins.createdAt), "MMM d, yyyy")}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
