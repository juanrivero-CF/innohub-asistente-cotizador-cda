"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import ThemeProvider from "@/components/layout/ThemeProvider";
import AppLayout from "@/components/layout/AppLayout";
import type { Profile } from "@/lib/types";
import type { SidebarLink } from "@/components/layout/Sidebar";

const sidebarLinks: SidebarLink[] = [
  {
    href: "/dashboard",
    label: "Cotizaciones",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path
          d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M14 2v6h6M16 13H8M16 17H8M10 9H8"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    href: "/dashboard/nueva",
    label: "Nueva cotización",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 1a4 4 0 014 4v7a4 4 0 01-8 0V5a4 4 0 014-4z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        window.location.href = "/login";
        return;
      }

      // Fire-and-forget: update profile + send access log to Hub
      fetch("/api/auth/profile", { method: "POST" }).catch(() => {});

      // Fetch profile direct from Supabase
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .single()
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .then((result: any) => {
          if (result.data) {
            setProfile(result.data as Profile);
          }
          setLoading(false);
        });
    });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cf-bg-gray">
        <div className="w-6 h-6 border-2 border-cf-green border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <ThemeProvider>
      <AppLayout profile={profile} sidebarLinks={sidebarLinks}>
        {children}
      </AppLayout>
    </ThemeProvider>
  );
}
