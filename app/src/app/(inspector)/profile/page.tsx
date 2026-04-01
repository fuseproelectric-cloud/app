"use client";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { LogOut, User, Mail, Phone } from "lucide-react";

export default function ProfilePage() {
  const { data: session } = useSession();
  const { data: me } = trpc.auth.me.useQuery();

  return (
    <div className="p-4 pt-5">
      <h1 className="text-xl font-bold mb-5">Profile</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
            <User className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <p className="font-semibold">{me?.name ?? session?.user?.name}</p>
            <p className="text-xs text-orange-500 font-medium">{me?.role}</p>
          </div>
        </div>
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-gray-400" />
            {me?.email}
          </div>
          {me?.phone && (
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-400" />
              {me.phone}
            </div>
          )}
        </div>
      </div>

      <Button
        variant="outline"
        className="w-full text-red-600 border-red-200 hover:bg-red-50"
        onClick={() => signOut({ callbackUrl: "/login" })}
      >
        <LogOut className="w-4 h-4 mr-2" />
        Sign Out
      </Button>
    </div>
  );
}
