"use client";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardList, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { format } from "date-fns";

const STATUS_COLORS: Record<string, string> = {
  NEW: "bg-gray-100 text-gray-700",
  ASSIGNED: "bg-orange-100 text-orange-600",
  IN_PROGRESS: "bg-yellow-100 text-yellow-700",
  COMPLETED: "bg-green-100 text-green-700",
  UNDER_REVIEW: "bg-purple-100 text-purple-700",
  SENT_TO_CLIENT: "bg-teal-100 text-teal-700",
};

export function DashboardMetrics() {
  const { data, isLoading } = trpc.workOrder.dashboardStats.useQuery();

  if (isLoading) return <div className="text-sm text-gray-400">Loading...</div>;
  if (!data) return null;

  const cards = [
    { label: "Total Orders", value: data.total, icon: ClipboardList, color: "text-orange-500" },
    { label: "New", value: data.newCount, icon: AlertCircle, color: "text-gray-600" },
    { label: "In Progress", value: data.inProgressCount, icon: Clock, color: "text-yellow-600" },
    { label: "Completed", value: data.completedCount, icon: CheckCircle, color: "text-green-600" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{label}</p>
                  <p className="text-3xl font-bold">{value}</p>
                </div>
                <Icon className={`w-8 h-8 ${color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {data.todayOrders.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Today's Schedule ({format(new Date(), "MMM d")})</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {data.todayOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{order.clientName}</p>
                    <p className="text-xs text-gray-500">{order.address}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[order.status] ?? ""}`}>
                      {order.status.replace(/_/g, " ")}
                    </span>
                    {order.inspector && <p className="text-xs text-gray-400 mt-0.5">{order.inspector.name}</p>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
