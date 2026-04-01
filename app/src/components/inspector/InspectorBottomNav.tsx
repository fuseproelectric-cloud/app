"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, User } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/jobs", label: "Jobs", icon: Briefcase },
  { href: "/profile", label: "Profile", icon: User },
];

export function InspectorBottomNav() {
  const pathname = usePathname();
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex z-50"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {tabs.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (pathname.startsWith(href + "/") && href !== "/profile");
        return (
          <Link key={href} href={href} className={cn(
            "flex-1 flex flex-col items-center justify-center py-3 gap-1 text-xs font-semibold transition-colors min-h-[56px]",
            active ? "text-orange-600" : "text-gray-500"
          )}>
            <Icon className={cn("w-6 h-6", active ? "text-orange-600" : "text-gray-400")} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
