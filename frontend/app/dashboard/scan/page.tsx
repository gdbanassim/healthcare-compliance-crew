"use client";

import { useState } from "react";
import { useComplianceScan } from "@/hooks/useComplianceScan";
import ScanProgress from "@/components/scan/ScanProgress";
import ReportDetail from "@/components/reports/ReportDetail";
import Link from "next/link";

const TIME_OPTIONS = [
  { label: "Last 7 days",  value: "7 days" },
  { label: "Last 30 days", value: "30 days" },
  { label: "Last 60 days", value: "60 days" },
  { label: "Last 90 days", value: "90 days" },
];

export default function ScanPage() {
  const [orgName, setOrgName] = useState("");
  const [timePeriod, setTimePeriod] = useState("30 days");
  const { isLoading, progress, currentMessage, currentAgent, report, error, startScan, reset } =
    useComplianceScan();

  // ── Show report when done ────────────────────────────────
  if (report) {
    return (
      <div className="p-8 max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={reset}
            className="text-sm text-gray-400 hover:text-gray-600 transition"
          >
            ← New Scan
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Scan Complete</h1>
        </div>
        <ReportDetail report={report} />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">New Compliance Scan</h1>
        <p className="text-gray-500 text-sm mt-1">
          AI agents will scan HIPAA, FDA, CMS regulations, identify gaps, and
          draft policies for your organization.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <p className="text-red-700 text-sm font-medium">⚠️ {error}</p>
          <button onClick={reset} className="mt-2 text-xs text-red-500 hover:underline">
            Try again
          </button>
        </div>
      )}

      {/* Form */}
      {!isLoading && !error && (
        <form
          onSubmit={(e) => { e.preventDefault(); startScan(orgName, timePeriod); }}
          className="bg-white rounded-2xl shadow p-6 space-y-5"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Organization Name
            </label>
            <input
              type="text"
              required
              maxLength={255}
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Acme Health Systems"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Scan Period
            </label>
            <select
              value={timePeriod}
              onChange={(e) => setTimePeriod(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            >
              {TIME_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-800 space-y-1">
            <p className="font-semibold">🤖 What the AI crew does:</p>
            <ul className="list-disc list-inside text-blue-700 space-y-0.5 text-xs">
              <li>🔍 Scans HIPAA, FDA, CMS & state regulations</li>
              <li>📊 Performs compliance gap analysis</li>
              <li>📝 Drafts updated compliance policies</li>
              <li>✅ QA reviews all generated documents</li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={!orgName.trim()}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold rounded-lg text-sm transition"
          >
            🚀 Start Compliance Scan
          </button>
        </form>
      )}

      {/* Progress */}
      {isLoading && (
        <ScanProgress
          progress={progress}
          message={currentMessage}
          activeAgent={currentAgent}
        />
      )}
    </div>
  );
}