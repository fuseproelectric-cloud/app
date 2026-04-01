"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LayoutDashboard, ClipboardList, FileCheck, Settings, LogOut, Zap, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/dashboard",    label: "Dashboard",    icon: LayoutDashboard },
  { href: "/work-orders",  label: "Work Orders",  icon: ClipboardList },
  { href: "/inspections",  label: "Inspections",  icon: FileCheck },
  { href: "/settings",     label: "Settings",     icon: Settings },
];

function SidebarContent({ onNav }: { onNav?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 p-6 border-b border-slate-700">
        <div className="bg-orange-500 rounded-full p-1.5"><Zap className="w-5 h-5" /></div>
        <div>
          <div className="font-bold text-sm">EasyHS Field Service</div>
          <div className="text-xs text-slate-400">Dispatcher Portal</div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} onClick={onNav} className={cn(
            "flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors",
            pathname === href || pathname.startsWith(href + "/")
              ? "bg-orange-500 text-white"
              : "text-slate-300 hover:bg-slate-800 hover:text-white"
          )}>
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-700">
        <Button variant="ghost" className="w-full justify-start text-slate-300 hover:text-white hover:bg-slate-800" onClick={() => signOut()}>
          <LogOut className="w-4 h-4 mr-2" />Sign Out
        </Button>
      </div>
    </div>
  );
}

export function DispatcherSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-slate-900 text-white flex items-center gap-3 px-4 py-3 border-b border-slate-700">
        <button onClick={() => setOpen(true)} className="p-1.5 rounded-lg hover:bg-slate-800 transition-colors">
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="bg-orange-500 rounded-full p-1"><Zap className="w-4 h-4" /></div>
          <span className="font-bold text-sm">EasyHS Field Service</span>
        </div>
      </div>

      {/* Mobile overlay */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="relative w-72 bg-slate-900 text-white flex flex-col h-full shadow-2xl">
            <button
              onClick={() => setOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent onNav={() => setOpen(false)} />
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 bg-slate-900 text-white flex-col h-full flex-shrink-0">
        <SidebarContent />
      </aside>
    </>
  );
}
