"use client";

import { useState } from "react";
import type { GapAnalysis, PolicyDocument, RegulatoryUpdate, ScanReport } from "@/types";
import clsx from "clsx";

type Tab = "overview" | "updates" | "gaps" | "policies";

const RISK_STYLE: Record<string, string> = {
  high:   "bg-red-100 text-red-700 border-red-200",
  medium: "bg-yellow-100 text-yellow-700 border-yellow-200",
  low:    "bg-green-100 text-green-700 border-green-200",
};
const RISK_DOT: Record<string, string> = {
  high: "🔴", medium: "🟡", low: "🟢",
};

export default function ReportDetail({ report }: { report: ScanReport }) {
  const [tab, setTab] = useState<Tab>("overview");

  const TABS: { id: Tab; label: string; count?: number }[] = [
    { id: "overview",  label: "Overview" },
    { id: "updates",   label: "Regulations", count: report.regulatory_updates.length },
    { id: "gaps",      label: "Gaps",        count: report.gap_analyses.length },
    { id: "policies",  label: "Policies",    count: report.policy_documents.length },
  ];

  return (
    <div className="space-y-6">
      {/* Risk Summary */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="High Risk"   value={report.total_high_risk}   color="bg-red-50 text-red-700"    icon="🔴" />
        <StatCard label="Medium Risk" value={report.total_medium_risk} color="bg-yellow-50 text-yellow-700" icon="🟡" />
        <StatCard label="Low Risk"    value={report.total_low_risk}    color="bg-green-50 text-green-700"  icon="🟢" />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <div className="flex border-b border-gray-100">
          {TABS.map(({ id, label, count }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={clsx(
                "flex-1 py-3 px-2 text-sm font-medium transition-colors",
                tab === id
                  ? "text-blue-600 border-b-2 border-blue-500 bg-blue-50"
                  : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"
              )}
            >
              {label}
              {count !== undefined && (
                <span className="ml-1.5 px-1.5 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="p-6">
          {tab === "overview"  && <OverviewTab  report={report} />}
          {tab === "updates"   && <UpdatesTab   updates={report.regulatory_updates} />}
          {tab === "gaps"      && <GapsTab      gaps={report.gap_analyses} />}
          {tab === "policies"  && <PoliciesTab  policies={report.policy_documents} />}
        </div>
      </div>
    </div>
  );
}

// ── Stat Card ────────────────────────────────────────────────

function StatCard({ label, value, color, icon }: {
  label: string; value: number; color: string; icon: string;
}) {
  return (
    <div className={clsx("rounded-xl p-4", color)}>
      <div className="flex items-center gap-2 mb-1">
        <span>{icon}</span>
        <span className="text-xs font-medium opacity-70">{label}</span>
      </div>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}

// ── Overview Tab ─────────────────────────────────────────────

function OverviewTab({ report }: { report: ScanReport }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 text-sm">
        {[
          ["Organization",  report.organization_name],
          ["Scan Period",   report.time_period],
          ["Status",        report.status],
          ["Completed",     report.completed_at ? new Date(report.completed_at).toLocaleDateString() : "—"],
        ].map(([k, v]) => (
          <div key={k}>
            <p className="text-gray-400 text-xs mb-0.5">{k}</p>
            <p className="font-medium">{v}</p>
          </div>
        ))}
      </div>
      <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-700">
        <p className="font-semibold mb-1">📊 Summary</p>
        <p>
          Found <strong>{report.regulatory_updates.length}</strong> regulatory updates,{" "}
          <strong>{report.gap_analyses.length}</strong> compliance gaps, and generated{" "}
          <strong>{report.policy_documents.length}</strong> policy documents.
        </p>
      </div>
    </div>
  );
}

// ── Updates Tab ──────────────────────────────────────────────

function UpdatesTab({ updates }: { updates: RegulatoryUpdate[] }) {
  if (!updates.length) return <Empty msg="No regulatory updates found" />;

  return (
    <div className="space-y-3">
      {updates.map((u) => (
        <div key={u.regulation_id} className={clsx("border rounded-xl p-4", RISK_STYLE[u.risk_level])}>
          <div className="flex items-center gap-2 mb-1">
            <span>{RISK_DOT[u.risk_level]}</span>
            <span className="text-xs font-mono opacity-60">{u.regulation_id}</span>
          </div>
          <p className="font-semibold text-sm">{u.title}</p>
          <p className="text-xs opacity-70 mt-0.5">{u.source_authority}</p>
          <p className="text-sm mt-2 opacity-90">{u.summary}</p>
          {u.compliance_deadline && (
            <p className="text-xs mt-2 font-medium">📅 Deadline: {u.compliance_deadline}</p>
          )}
          {u.source_url && (
            <a
              href={u.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs underline mt-1 inline-block opacity-70"
            >
              View source ↗
            </a>
          )}
        </div>
      ))}
    </div>
  );
}

// ── Gaps Tab ─────────────────────────────────────────────────

function GapsTab({ gaps }: { gaps: GapAnalysis[] }) {
  if (!gaps.length) return <Empty msg="No compliance gaps identified" />;

  const sorted = [...gaps].sort((a, b) => b.risk_score - a.risk_score);

  return (
    <div className="space-y-3">
      {sorted.map((g) => (
        <div key={g.gap_id} className="border border-gray-200 rounded-xl p-4">
          {/* Header */}
          <div className="flex items-center gap-2 mb-2">
            <span className={clsx(
              "px-2 py-0.5 rounded text-xs font-bold",
              g.risk_score >= 8 ? "bg-red-100 text-red-700"
              : g.risk_score >= 5 ? "bg-yellow-100 text-yellow-700"
              : "bg-green-100 text-green-700"
            )}>
              Risk {g.risk_score}/10
            </span>
            <span className="text-xs text-gray-400 font-mono">{g.regulation_reference}</span>
          </div>

          {/* States */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-gray-400 font-medium mb-0.5">Current State</p>
              <p className="text-gray-700">{g.current_state}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium mb-0.5">Required State</p>
              <p className="text-gray-700">{g.required_state}</p>
            </div>
          </div>

          {/* Tags */}
          {g.affected_departments.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {g.affected_departments.map((d) => (
                <span key={d} className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs">{d}</span>
              ))}
            </div>
          )}

          <p className="text-xs text-gray-400 mt-2">
            ~{g.remediation_effort_hours}h to remediate
            {g.responsible_party && ` · ${g.responsible_party}`}
            {g.deadline && ` · Due: ${g.deadline}`}
          </p>
        </div>
      ))}
    </div>
  );
}

// ── Policies Tab ─────────────────────────────────────────────

function PoliciesTab({ policies }: { policies: PolicyDocument[] }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (!policies.length) return <Empty msg="No policy documents generated" />;

  return (
    <div className="space-y-3">
      {policies.map((p) => (
        <div key={p.policy_id} className="border border-gray-200 rounded-xl overflow-hidden">
          <button
            onClick={() => setExpanded(expanded === p.policy_id ? null : p.policy_id)}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 transition"
          >
            <div className="flex items-center gap-3">
              <span>📄</span>
              <div>
                <p className="text-sm font-medium text-gray-900">{p.title}</p>
                <p className="text-xs text-gray-400">
                  v{p.version}
                  {p.effective_date && ` · Effective: ${p.effective_date}`}
                  {p.qa_passed && <span className="ml-2 text-green-600">✓ QA Passed</span>}
                </p>
              </div>
            </div>
            <span className="text-gray-400 text-xs">{expanded === p.policy_id ? "▲" : "▼"}</span>
          </button>

          {expanded === p.policy_id && (
            <div className="border-t border-gray-100 p-4">
              {p.regulatory_references.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {p.regulatory_references.map((r) => (
                    <span key={r} className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-xs font-mono">{r}</span>
                  ))}
                </div>
              )}
              <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto leading-relaxed">
                {p.content}
              </pre>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ── Empty State ──────────────────────────────────────────────

function Empty({ msg }: { msg: string }) {
  return (
    <div className="text-center py-12 text-gray-400">
      <p className="text-4xl mb-3">📭</p>
      <p className="text-sm">{msg}</p>
    </div>
  );
}