import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function HomePage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const role = (session.user as { role: string }).role;
  if (role === "INSPECTOR") {
    redirect("/jobs");
  }
  redirect("/dashboard");
}
