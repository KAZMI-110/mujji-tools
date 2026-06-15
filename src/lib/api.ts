// Real API client for AI-WEB_VULN_SCAN SOC
// Connected via Vite proxy in vite.config.ts

export async function fetchStats() {
  const res = await fetch("/api/stats");
  if (!res.ok) throw new Error("Failed to fetch stats");
  return res.json();
}

export async function fetchRecentScans() {
  const res = await fetch("/api/recent-scans");
  if (!res.ok) throw new Error("Failed to fetch recent scans");
  return res.json();
}

export async function fetchFindings() {
  const res = await fetch("/api/findings");
  if (!res.ok) throw new Error("Failed to fetch findings");
  return res.json();
}

export async function fetchSeverityDistribution() {
  const res = await fetch("/api/severity-distribution");
  if (!res.ok) throw new Error("Failed to fetch severity distribution");
  return res.json();
}

export async function fetchModuleFrequency() {
  const res = await fetch("/api/module-frequency");
  if (!res.ok) throw new Error("Failed to fetch module frequency");
  return res.json();
}

export async function fetchTrend() {
  const res = await fetch("/api/trend");
  if (!res.ok) throw new Error("Failed to fetch trend data");
  return res.json();
}

export interface ScanConfig {
  target: string;
  mode: string;
  depth: number;
  threads: number;
  recon: boolean;
  ai_payloads: boolean;
  modules: string[];
}

export async function createScan(config: ScanConfig) {
  const res = await fetch("/api/scans", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(config),
  });
  if (!res.ok) throw new Error("Failed to create scan");
  return res.json();
}

export async function terminateScan(scanId: string) {
  const res = await fetch(`/api/scans/${scanId}/terminate`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to terminate scan");
  return res.json();
}
