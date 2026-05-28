"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const NAV = [
  { href: "/dashboard",         label: "Dashboard",  icon: "🏠" },
  { href: "/dashboard/scan",    label: "New Scan",    icon: "🔍" },
  { href: "/dashboard/reports", label: "Reports",     icon: "📊" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex">
      {/* ── Sidebar ──────────────────────────────────────── */}
      <aside className="w-60 bg-white border-r border-gray-100 flex flex-col fixed h-full z-10 shadow-sm">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏥</span>
            <div>
              <p className="font-bold text-sm text-gray-900 leading-tight">Healthcare</p>
              <p className="text-xs text-gray-400">Compliance Crew</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map(({ href, label, icon }) => (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                pathname === href
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <span>{icon}</span>
              {label}
            </Link>
          ))}
        </nav>

        <div className="px-6 py-4 border-t border-gray-100 text-xs text-gray-400">
          AI-powered · HIPAA-aware
        </div>
      </aside>

      {/* ── Main ─────────────────────────────────────────── */}
      <main className="flex-1 ml-60 min-h-screen">{children}</main>
    </div>
  );
}