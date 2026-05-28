export type RiskLevel = "high" | "medium" | "low";
export type ScanStatus = "pending" | "running" | "completed" | "failed";

export interface RegulatoryUpdate {
  regulation_id: string;
  title: string;
  source_authority: string;
  effective_date: string | null;
  summary: string;
  affected_entities: string[];
  compliance_deadline: string | null;
  risk_level: RiskLevel;
  source_url: string | null;
}

export interface GapAnalysis {
  gap_id: string;
  regulation_reference: string;
  current_state: string;
  required_state: string;
  affected_departments: string[];
  affected_systems: string[];
  risk_score: number;
  remediation_effort_hours: number;
  responsible_party: string | null;
  deadline: string | null;
}

export interface PolicyDocument {
  policy_id: string;
  title: string;
  version: string;
  effective_date: string | null;
  regulatory_references: string[];
  content: string;
  review_date: string | null;
  qa_passed: boolean;
}

export interface ScanSummary {
  id: string;
  organization_name: string;
  time_period: string;
  status: ScanStatus;
  created_at: string;
  completed_at: string | null;
  total_updates: number;
  total_gaps: number;
  total_policies: number;
}

export interface ScanReport {
  id: string;
  organization_name: string;
  time_period: string;
  status: ScanStatus;
  error: string | null;
  created_at: string;
  completed_at: string | null;
  total_high_risk: number;
  total_medium_risk: number;
  total_low_risk: number;
  regulatory_updates: RegulatoryUpdate[];
  gap_analyses: GapAnalysis[];
  policy_documents: PolicyDocument[];
}

export interface ScanEvent {
  event_type: "agent_start" | "task_complete" | "scan_done" | "error";
  agent: string | null;
  message: string;
  progress: number;
  data: Record<string, unknown> | null;
}