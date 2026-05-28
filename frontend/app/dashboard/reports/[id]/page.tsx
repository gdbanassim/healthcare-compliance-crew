"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ScanReport } from "@/types";
import ReportDetail from "@/components/reports/ReportDetail";
import Link from "next/link";

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const { data: report, isLoading, error } = useQuery<ScanReport>({
    queryKey: ["scan", id],
    queryFn: async () => (await api.get(`/scans/${id}`)).data,
    enabled: !!id,
    refetchInterval: (query) =>
      query.state.data?.status === "running" ? 3000 : false,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-400 text-sm animate-pulse">Loading report...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500 text-sm mb-2">Report not found.</p>
        <Link href="/dashboard/reports" className="text-blue-600 text-sm hover:underline">
          ← Back to reports
        </Link>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm mb-6 text-gray-400">
        <Link href="/dashboard" className="hover:text-gray-600 transition">Dashboard</Link>
        <span>/</span>
        <Link href="/dashboard/reports" className="hover:text-gray-600 transition">Reports</Link>
        <span>/</span>
        <span className="text-gray-700 font-medium">{report.organization_name}</span>
      </div>

      <ReportDetail report={report} />
    </div>
  );
}