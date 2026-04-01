"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const schema = z.object({
  clientName: z.string().min(1, "Required"),
  clientEmail: z.string().email("Invalid email").optional().or(z.literal("")),
  clientPhone: z.string().optional(),
  address: z.string().min(1, "Required"),
  city: z.string().default("Chicago"),
  state: z.string().default("IL"),
  zipCode: z.string().optional(),
  notes: z.string().optional(),
  inspectorId: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface WorkOrderFormProps {
  defaultValues?: Partial<FormData & { id: string }>;
  onSuccess?: (id: string) => void;
}

export function WorkOrderForm({ defaultValues, onSuccess }: WorkOrderFormProps) {
  const router = useRouter();
  const { data: inspectors } = trpc.auth.inspectors.useQuery();
  const createMutation = trpc.workOrder.create.useMutation();
  const assignMutation = trpc.workOrder.assign.useMutation();
  const utils = trpc.useUtils();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: { city: "Chicago", state: "IL", ...defaultValues },
  });

  const selectedInspectorId = watch("inspectorId");

  async function onSubmit(data: FormData) {
    try {
      const { inspectorId, ...orderData } = data;
      const order = await createMutation.mutateAsync(orderData);

      if (inspectorId) {
        await assignMutation.mutateAsync({ id: order.id, inspectorId });
      }

      await utils.workOrder.list.invalidate();
      toast.success("Work order created");
      if (onSuccess) {
        onSuccess(order.id);
      } else {
        router.push(`/work-orders/${order.id}`);
      }
    } catch {
      toast.error("Failed to create work order");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label>Client Name *</Label>
          <Input {...register("clientName")} placeholder="John Smith" />
          {errors.clientName && <p className="text-xs text-red-500">{errors.clientName.message}</p>}
        </div>
        <div className="space-y-1">
          <Label>Client Email</Label>
          <Input {...register("clientEmail")} type="email" placeholder="john@example.com" />
          {errors.clientEmail && <p className="text-xs text-red-500">{errors.clientEmail.message}</p>}
        </div>
        <div className="space-y-1">
          <Label>Client Phone</Label>
          <Input {...register("clientPhone")} placeholder="(312) 555-0000" />
        </div>
        <div className="space-y-1">
          <Label>Address *</Label>
          <Input {...register("address")} placeholder="123 Main St" />
          {errors.address && <p className="text-xs text-red-500">{errors.address.message}</p>}
        </div>
        <div className="space-y-1">
          <Label>City</Label>
          <Input {...register("city")} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label>State</Label>
            <Input {...register("state")} maxLength={2} />
          </div>
          <div className="space-y-1">
            <Label>ZIP</Label>
            <Input {...register("zipCode")} placeholder="60601" />
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <Label>Assign Inspector</Label>
        <Select onValueChange={(v) => setValue("inspectorId", v)} defaultValue={selectedInspectorId}>
          <SelectTrigger>
            <SelectValue placeholder="Select inspector (optional)" />
          </SelectTrigger>
          <SelectContent>
            {inspectors?.map((ins) => (
              <SelectItem key={ins.id} value={ins.id}>{ins.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label>Notes</Label>
        <Textarea {...register("notes")} placeholder="Special instructions, access codes, etc." rows={3} />
      </div>

      <Button type="submit" disabled={isSubmitting} className="bg-orange-600 hover:bg-orange-500">
        {isSubmitting ? "Creating..." : "Create Work Order"}
      </Button>
    </form>
  );
}
