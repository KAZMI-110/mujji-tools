export interface Finding {
  id: string;
  scan_id?: string;
  title: string;
  endpoint: string;
  severity: "Critical" | "High" | "Medium" | "Low" | "Info";
  module: string;
  cwe: string;
  confidence: number;
  ai: string;
}

export interface Scan {
  id: string;
  target: string;
  started: string;
  findings: number;
  status: "complete" | "running" | "failed" | "queued" | "pending";
  progress: number;
}

export interface StatItem {
  label: string;
  value: string;
  delta: string;
  icon: string;
  color: string;
}

export interface SeverityDist {
  name: string;
  value: number;
  color: string;
}

export interface ModuleFreq {
  module: string;
  count: number;
}

export interface TimelineItem {
  day: string;
  critical: number;
  high: number;
  medium: number;
  low?: number;
}

export interface AIProvider {
  name: string;
  status: "online" | "offline" | "degraded";
  latency: string;
}

export interface ReportItem {
  id: string;
  target: string;
  timestamp: string;
  findingsCount: number;
  riskScore: number;
  status: "complete" | "pending" | "failed";
}

export interface ReconData {
  domain?: string;
  ip?: string;
  server?: string;
  dns?: Record<string, string | string[]>;
  technologies?: string[];
  subdomains?: string[];
  whois?: Record<string, string>;
}

export interface ReportContent {
  title: string;
  target: string;
  date: string;
  findings: Finding[];
  summary: {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    info: number;
  };
}
