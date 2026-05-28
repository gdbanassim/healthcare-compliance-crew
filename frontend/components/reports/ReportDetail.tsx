import { ScanReport } from "@/types";
import { AlertTriangle, CheckCircle, FileText, Info } from "lucide-react";

export default function ReportDetail({ report }: { report: ScanReport }) {
  if (!report) return null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 font-medium mb-1">Status</p>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span className="text-xl font-bold capitalize">{report.status}</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 font-medium mb-1">Total Updates</p>
          <p className="text-2xl font-bold text-gray-900">{report.regulatory_updates?.length || 0}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-red-50">
          <p className="text-sm text-red-500 font-medium mb-1">High Risk Gaps</p>
          <p className="text-2xl font-bold text-red-700">{report.total_high_risk}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-50">
          <p className="text-sm text-blue-500 font-medium mb-1">Policies Drafted</p>
          <p className="text-2xl font-bold text-blue-700">{report.policy_documents?.length || 0}</p>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Gap Analysis */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" /> Gap Analysis
          </h2>
          <div className="space-y-4">
            {report.gap_analyses?.length ? report.gap_analyses.map((gap, i) => (
              <div key={i} className="p-4 rounded-xl border border-gray-100 bg-gray-50">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-900 text-sm">{gap.regulation_reference}</h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    gap.risk_score >= 8 ? 'bg-red-100 text-red-700' :
                    gap.risk_score >= 4 ? 'bg-amber-100 text-amber-700' :
                    'bg-green-100 text-green-700'
                  }`}>Risk: {gap.risk_score}/10</span>
                </div>
                <p className="text-sm text-gray-600 mb-3"><span className="font-medium">Current:</span> {gap.current_state}</p>
                <p className="text-sm text-gray-600"><span className="font-medium text-amber-700">Required:</span> {gap.required_state}</p>
              </div>
            )) : (
              <p className="text-sm text-gray-500 text-center py-4">No gaps identified.</p>
            )}
          </div>
        </div>

        {/* Policies */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-500" /> Drafted Policies
          </h2>
          <div className="space-y-4">
            {report.policy_documents?.length ? report.policy_documents.map((policy, i) => (
              <div key={i} className="p-4 rounded-xl border border-gray-100 bg-gray-50">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-900 text-sm">{policy.title}</h3>
                  {policy.qa_passed && (
                    <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs font-medium">QA Passed</span>
                  )}
                </div>
                <div className="text-xs text-gray-500 mb-3 space-x-2">
                  <span>Version {policy.version}</span>
                  <span>•</span>
                  <span>Effective: {policy.effective_date || "Pending"}</span>
                </div>
                <div className="bg-white p-3 rounded border border-gray-200 text-xs text-gray-600 font-mono whitespace-pre-wrap max-h-40 overflow-y-auto">
                  {policy.content}
                </div>
              </div>
            )) : (
              <p className="text-sm text-gray-500 text-center py-4">No policies drafted.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
