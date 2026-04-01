"use client";
import { use } from "react";
import { trpc } from "@/lib/trpc";
import { InspectorAssign } from "@/components/dispatcher/InspectorAssign";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import Link from "next/link";
import { ArrowLeft, MapPin, Phone, Mail, Calendar, FileText } from "lucide-react";
import { toast } from "sonner";
import { sendReportEmail } from "@/server/services/email";

const STATUS_COLORS: Record<string, string> = {
  NEW: "bg-gray-100 text-gray-700",
  ASSIGNED: "bg-orange-100 text-orange-600",
  IN_PROGRESS: "bg-yellow-100 text-yellow-700",
  COMPLETED: "bg-green-100 text-green-700",
  UNDER_REVIEW: "bg-purple-100 text-purple-700",
  SENT_TO_CLIENT: "bg-teal-100 text-teal-700",
};

export default function WorkOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: order, isLoading, refetch } = trpc.workOrder.byId.useQuery(id);
  const sendMutation = trpc.inspection.sendToClient.useMutation();

  if (isLoading) return <div className="text-gray-400 text-sm">Loading...</div>;
  if (!order) return <div className="text-red-500 text-sm">Work order not found</div>;

  async function handleGeneratePdf() {
    try {
      const res = await fetch(`/api/pdf/${order!.inspection!.id}`);
      if (!res.ok) throw new Error("Failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `inspection-${order!.id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      await refetch();
      toast.success("PDF generated and downloaded");
    } catch {
      toast.error("Failed to generate PDF");
    }
  }

  async function handleSendToClient() {
    if (!order!.inspection || !order!.inspection.pdfUrl) {
      toast.error("Generate PDF first");
      return;
    }
    if (!order!.clientEmail) {
      toast.error("Client email required");
      return;
    }
    try {
      await sendMutation.mutateAsync({ inspectionId: order!.inspection.id, pdfUrl: order!.inspection.pdfUrl });
      toast.success("Report sent to client");
      await refetch();
    } catch {
      toast.error("Failed to send");
    }
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/work-orders"><ArrowLeft className="w-4 h-4 mr-1" />Back</Link>
        </Button>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{order.clientName}</h1>
          <div className="flex items-center gap-1 text-gray-500 mt-1">
            <MapPin className="w-4 h-4" />{order.address}, {order.city}, {order.state}
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_COLORS[order.status] ?? ""}`}>
          {order.status.replace(/_/g, " ")}
        </span>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Client Details</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          {order.clientPhone && <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-gray-400" />{order.clientPhone}</div>}
          {order.clientEmail && <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-gray-400" />{order.clientEmail}</div>}
          {order.scheduledDate && <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-gray-400" />{format(new Date(order.scheduledDate), "MMMM d, yyyy")}</div>}
          {order.notes && <p className="text-gray-600 mt-2 pt-2 border-t">{order.notes}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Inspector Assignment</CardTitle></CardHeader>
        <CardContent>
          {order.inspector && (
            <p className="text-sm text-gray-600 mb-3">Currently: <strong>{order.inspector.name}</strong></p>
          )}
          <InspectorAssign workOrderId={order.id} currentInspectorId={order.inspectorId} onAssigned={() => refetch()} />
        </CardContent>
      </Card>

      {order.inspection && (
        <Card>
          <CardHeader><CardTitle className="text-base">Inspection</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-5 gap-2 text-center">
              {[
                { label: "Score", value: `${order.inspection.scorePercent ?? 0}%`, color: "text-orange-600" },
                { label: "Pass", value: order.inspection.passCount, color: "text-green-600" },
                { label: "Fail", value: order.inspection.failCount, color: "text-red-500" },
                { label: "Repair", value: order.inspection.repairCount, color: "text-amber-500" },
                { label: "N/A", value: order.inspection.naCount, color: "text-gray-400" },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-gray-50 rounded-lg p-2">
                  <p className={`font-bold text-lg ${color}`}>{value}</p>
                  <p className="text-xs text-gray-500">{label}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button onClick={handleGeneratePdf} variant="outline" size="sm">
                <FileText className="w-4 h-4 mr-1" />Generate PDF
              </Button>
              {order.clientEmail && (
                <Button onClick={handleSendToClient} size="sm" disabled={sendMutation.isPending} className="bg-orange-600 hover:bg-orange-500">
                  {sendMutation.isPending ? "Sending..." : "Send to Client"}
                </Button>
              )}
              {order.inspection.clientToken && (
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/report/${order.inspection.clientToken}`} target="_blank">View Report</Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
