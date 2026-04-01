import Link from "next/link";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, User } from "lucide-react";

const STATUS_LABELS: Record<string, string> = {
  NEW: "New",
  ASSIGNED: "Assigned",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  UNDER_REVIEW: "Under Review",
  SENT_TO_CLIENT: "Sent to Client",
};

const STATUS_VARIANTS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  NEW: "secondary",
  ASSIGNED: "default",
  IN_PROGRESS: "default",
  COMPLETED: "default",
  UNDER_REVIEW: "default",
  SENT_TO_CLIENT: "default",
};

interface WorkOrderCardProps {
  order: {
    id: string;
    clientName: string;
    address: string;
    city: string;
    state: string;
    status: string;
    scheduledDate?: Date | null;
    inspector?: { name: string } | null;
  };
}

export function WorkOrderCard({ order }: WorkOrderCardProps) {
  return (
    <Link href={`/work-orders/${order.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="pt-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{order.clientName}</p>
              <div className="flex items-center gap-1 text-sm text-gray-500 mt-0.5">
                <MapPin className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{order.address}, {order.city}</span>
              </div>
            </div>
            <Badge variant={STATUS_VARIANTS[order.status] ?? "secondary"} className="shrink-0">
              {STATUS_LABELS[order.status] ?? order.status}
            </Badge>
          </div>
          <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
            {order.scheduledDate && (
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {format(new Date(order.scheduledDate), "MMM d, yyyy")}
              </div>
            )}
            {order.inspector && (
              <div className="flex items-center gap-1">
                <User className="w-3 h-3" />
                {order.inspector.name}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
