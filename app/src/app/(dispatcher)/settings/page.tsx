"use client";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const newUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  role: z.enum(["ADMIN", "DISPATCHER", "INSPECTOR"]),
  password: z.string().min(8, "Min 8 characters"),
});

type NewUserForm = z.infer<typeof newUserSchema>;

export default function SettingsPage() {
  const { data: users, refetch } = trpc.auth.allUsers.useQuery();
  const createMutation = trpc.auth.createUser.useMutation();
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting }, reset } = useForm<NewUserForm>({
    resolver: zodResolver(newUserSchema),
    defaultValues: { role: "INSPECTOR" },
  });

  async function onSubmit(data: NewUserForm) {
    try {
      await createMutation.mutateAsync(data);
      toast.success("User created");
      reset();
      refetch();
    } catch (e: any) {
      toast.error(e.message ?? "Failed to create user");
    }
  }

  const ROLE_COLORS: Record<string, string> = {
    ADMIN: "bg-purple-100 text-purple-700",
    DISPATCHER: "bg-orange-100 text-orange-600",
    INSPECTOR: "bg-green-100 text-green-700",
  };

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      <Card>
        <CardHeader><CardTitle className="text-base">Add User</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Full Name</Label>
                <Input {...register("name")} placeholder="John Smith" />
                {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
              </div>
              <div className="space-y-1">
                <Label>Email</Label>
                <Input {...register("email")} type="email" placeholder="john@example.com" />
                {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
              </div>
              <div className="space-y-1">
                <Label>Phone</Label>
                <Input {...register("phone")} placeholder="(312) 555-0000" />
              </div>
              <div className="space-y-1">
                <Label>Role</Label>
                <Select defaultValue="INSPECTOR" onValueChange={(v) => setValue("role", v as any)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INSPECTOR">Inspector</SelectItem>
                    <SelectItem value="DISPATCHER">Dispatcher</SelectItem>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1 col-span-2">
                <Label>Password</Label>
                <Input {...register("password")} type="password" placeholder="Min 8 characters" />
                {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
              </div>
            </div>
            <Button type="submit" disabled={isSubmitting} className="bg-orange-600 hover:bg-orange-500">
              {isSubmitting ? "Creating..." : "Create User"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Users ({users?.length ?? 0})</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {users?.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-sm">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_COLORS[user.role] ?? ""}`}>{user.role}</span>
                  {!user.isActive && <span className="text-xs text-gray-400">Inactive</span>}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
