"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ScanSummary } from "@/types";
import Link from "next/link";
import clsx from "clsx";

const STATUS_BADGE: Record<string, string> = {
  pending:   "bg-gray-100 text-gray-600",
  running:   "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  failed:    "bg-red-100 text-red-600",
};

export default function DashboardPage() {
  const { data: scans = [], isLoading } = useQuery<ScanSummary[]>({
    queryKey: ["scans"],
    queryFn: async () => (await api.get("/scans")).data,
    refetchInterval: 5000,
  });

  const completed = scans.filter((s) => s.status === "completed").length;
  const failed    = scans.filter((s) => s.status === "failed").length;
  const running   = scans.filter((s) => s.status === "running").length;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            AI-powered healthcare regulatory compliance
          </p>
        </div>
        <Link
          href="/dashboard/scan"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition"
        >
          + New Scan
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Scans", value: scans.length,  icon: "🔍", color: "bg-blue-50 text-blue-700" },
          { label: "Completed",   value: completed,      icon: "✅", color: "bg-green-50 text-green-700" },
          { label: "Running",     value: running,        icon: "⚙️", color: "bg-yellow-50 text-yellow-700" },
          { label: "Failed",      value: failed,         icon: "⚠️", color: "bg-red-50 text-red-600" },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className={clsx("rounded-xl p-5", color)}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">{icon}</span>
              <span className="text-xs font-medium opacity-70">{label}</span>
            </div>
            <p className="text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {/* Scan List */}
      <div className="bg-white rounded-2xl shadow">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Recent Scans</h2>
          <Link href="/dashboard/reports" className="text-xs text-blue-600 hover:underline">
            View all →
          </Link>
        </div>

        {isLoading && (
          <p className="text-center text-sm text-gray-400 p-8">Loading...</p>
        )}

        {!isLoading && scans.length === 0 && (
          <div className="text-center py-14">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-gray-400 text-sm">No scans yet.</p>
            <Link href="/dashboard/scan" className="mt-2 inline-block text-blue-600 text-sm hover:underline">
              Run your first scan →
            </Link>
          </div>
        )}

        {scans.length > 0 && (
          <div className="divide-y divide-gray-50">
            {scans.slice(0, 8).map((scan) => (
              <Link
                key={scan.id}
                href={`/dashboard/reports/${scan.id}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">🏥</span>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {scan.organization_name}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(scan.created_at).toLocaleDateString()} ·{" "}
                      {scan.time_period} ·{" "}
                      {scan.total_updates} updates · {scan.total_gaps} gaps
                    </p>
                  </div>
                </div>
                <span className={clsx("px-2.5 py-1 rounded-full text-xs font-medium", STATUS_BADGE[scan.status])}>
                  {scan.status}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}