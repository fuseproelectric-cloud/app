"use client";
import { trpc } from "@/lib/trpc";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { MapPin, Calendar, ChevronRight, Play } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  ASSIGNED: "bg-orange-100 text-orange-600",
  IN_PROGRESS: "bg-yellow-100 text-yellow-700",
  COMPLETED: "bg-green-100 text-green-700",
};

export default function JobsPage() {
  const router = useRouter();
  const { data, isLoading } = trpc.workOrder.list.useQuery({ limit: 50, offset: 0 });

  function handleJobClick(order: { id: string; status: string }) {
    if (order.status === "ASSIGNED") {
      router.push(`/inspect/new/house-builder?workOrderId=${order.id}`);
    } else {
      // For in-progress/completed, go to house-builder which will detect existing inspection
      router.push(`/inspect/new/house-builder?workOrderId=${order.id}`);
    }
  }

  return (
    <div className="p-4 pt-5">
      <h1 className="text-xl font-bold text-gray-900 mb-4">My Jobs</h1>
      {isLoading ? (
        <div className="text-gray-400 text-sm text-center py-8">Loading...</div>
      ) : data?.items.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="font-medium">No jobs assigned</p>
          <p className="text-sm mt-1">Check back later</p>
        </div>
      ) : (
        <div className="space-y-3">
          {data?.items.map((order) => (
            <button
              key={order.id}
              onClick={() => handleJobClick(order)}
              className="w-full text-left bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3 active:scale-[0.99] transition-transform"
            >
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                order.status === "IN_PROGRESS" ? "bg-yellow-100" : order.status === "COMPLETED" ? "bg-green-100" : "bg-orange-100"
              )}>
                <Play className={cn("w-4 h-4", order.status === "IN_PROGRESS" ? "text-yellow-600" : order.status === "COMPLETED" ? "text-green-600" : "text-orange-500")} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{order.clientName}</p>
                <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                  <MapPin className="w-3 h-3" />{order.address}
                </div>
                {order.scheduledDate && (
                  <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                    <Calendar className="w-3 h-3" />{format(new Date(order.scheduledDate), "MMM d, h:mm a")}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <span className={`text-xs px-2 py-1 rounded-full font-semibold whitespace-nowrap ${STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-600"}`}>
                  {order.status.replace(/_/g, " ")}
                </span>
                <ChevronRight className="w-4 h-4 text-gray-300" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
