import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { InspectorBottomNav } from "@/components/inspector/InspectorBottomNav";
import { OfflineIndicator } from "@/components/inspector/OfflineIndicator";

export default async function InspectorLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <OfflineIndicator />
      <main className="flex-1 pb-24">{children}</main>
      <InspectorBottomNav />
    </div>
  );
}
