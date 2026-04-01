import { DashboardMetrics } from "@/components/dispatcher/DashboardMetrics";

export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
      <DashboardMetrics />
    </div>
  );
}
