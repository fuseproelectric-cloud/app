import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DispatcherSidebar } from "@/components/dispatcher/DispatcherSidebar";

export default async function DispatcherLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const role = (session.user as { role: string }).role;
  if (role === "INSPECTOR") redirect("/jobs");

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <DispatcherSidebar />
      <main className="flex-1 overflow-y-auto p-4 md:p-6 pt-16 md:pt-6">{children}</main>
    </div>
  );
}
