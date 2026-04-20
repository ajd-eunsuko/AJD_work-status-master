export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  GEMINI_API_KEY: string;
}

export interface TaskRow {
  직급: string;
  성명: string;
  [key: string]: unknown;
}

export interface MemberAnalysis {
  name: string;
  rank: string;
  actualRole: string;
  features: string;
  risks: string;
  diagnosis: string;
}

export interface WorkflowStep {
  step: string;
  owner: string;
  description: string;
  isBottleneck: boolean;
  bottleneckReason?: string;
  tip: string;
}

export interface WorkflowAnalysis {
  summary: string;
  steps: WorkflowStep[];
  bottleneckSolution: string;
  riskSimulation: string;
}

export interface OrgDiagnosis {
  items: { title: string; content: string }[];
  coreProblems: string[];
}

export interface StrategicProposal {
  items: { title: string; targetProblem: string; content: string }[];
}

export interface StructuredReport {
  teamSummary: {
    oneLiner: string;
    individualCapacity: string;
    execution: string;
    problem: string;
  };
  taskStatus: { category: string; hours: number; percentage: number }[];
  members: MemberAnalysis[];
  workflow: WorkflowAnalysis;
  orgDiagnosis: OrgDiagnosis;
  proposal: StrategicProposal;
}

export interface AnalysisRow {
  id: number;
  team: string;
  file_name: string;
  uploaded_at: number;
  input_data: string;
  report: string;
  member_count: number;
  total_hours: number;
}
