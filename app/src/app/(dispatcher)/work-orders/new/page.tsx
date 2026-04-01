import { WorkOrderForm } from "@/components/dispatcher/WorkOrderForm";

export default function NewWorkOrderPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">New Work Order</h1>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <WorkOrderForm />
      </div>
    </div>
  );
}
