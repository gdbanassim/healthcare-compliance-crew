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

export default function ReportsPage() {
  const { data: scans = [], isLoading } = useQuery<ScanSummary[]>({
    queryKey: ["scans"],
    queryFn: async () => (await api.get("/scans")).data,
    refetchInterval: 6000,
  });

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Reports</h1>
          <p className="text-sm text-gray-500 mt-1">
            {scans.length} scan{scans.length !== 1 ? "s" : ""} in memory
          </p>
        </div>
        <Link
          href="/dashboard/scan"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition"
        >
          + New Scan
        </Link>
      </div>

      {isLoading && (
        <p className="text-center text-sm text-gray-400 py-8">Loading...</p>
      )}

      {!isLoading && scans.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl shadow">
          <p className="text-4xl mb-3">📭</p>
          <p className="text-gray-500 text-sm">No reports yet.</p>
          <Link href="/dashboard/scan" className="mt-2 inline-block text-blue-600 text-sm hover:underline">
            Run your first scan →
          </Link>
        </div>
      )}

      {scans.length > 0 && (
        <div className="bg-white rounded-2xl shadow divide-y divide-gray-50">
          {scans.map((scan) => (
            <Link
              key={scan.id}
              href={`/dashboard/reports/${scan.id}`}
              className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition"
            >
              <div className="flex items-center gap-4">
                <span className="text-2xl">🏥</span>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {scan.organization_name}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(scan.created_at).toLocaleString()} · {scan.time_period}
                  </p>
                  <div className="flex gap-3 mt-1 text-xs text-gray-500">
                    <span>📋 {scan.total_updates} updates</span>
                    <span>🔍 {scan.total_gaps} gaps</span>
                    <span>📄 {scan.total_policies} policies</span>
                  </div>
                </div>
              </div>
              <span className={clsx("px-3 py-1 rounded-full text-xs font-medium", STATUS_BADGE[scan.status])}>
                {scan.status}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}