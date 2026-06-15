import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, AlertTriangle, Server, Cpu, ArrowUpRight, type LucideIcon } from "lucide-react";
import type { SeverityDist } from "@/lib/types";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";
import { severityColor } from "@/lib/mock-data";
import { useRealScan } from "@/hooks/use-real-scan";
import { LiveTerminal } from "@/components/deep-eye/live-terminal";
import { useQuery } from "@tanstack/react-query";
import {
  fetchStats,
  fetchRecentScans,
  fetchSeverityDistribution,
  fetchModuleFrequency,
  fetchTrend,
} from "@/lib/api";
import { StatusBadge } from "@/components/deep-eye/status-badge";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Deep Eye SOC" },
      {
        name: "description",
        content:
          "Live overview of active scans, threat distribution, and AI-driven vulnerability findings.",
      },
    ],
  }),
  component: Dashboard,
});

const ICON_MAP: Record<string, LucideIcon> = { Activity, AlertTriangle, Server, Cpu };

interface DisplayStat {
  label: string;
  value: string;
  delta: string;
  icon: LucideIcon;
  color: string;
}

const TOOLTIP_STYLE = {
  background: "rgba(13, 17, 23, 0.95)",
  border: "1px solid var(--border)",
  borderRadius: "8px",
  fontFamily: "var(--font-mono)",
  fontSize: 12,
  color: "#ffffff",
  boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
};

function ChartHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div>
        <div className="text-sm font-semibold">{title}</div>
        {subtitle && <div className="text-xs text-muted-foreground mt-0.5">{subtitle}</div>}
      </div>
      {right}
    </div>
  );
}

function Dashboard() {
  const { lines } = useRealScan(true);

  const { data: stats } = useQuery({
    queryKey: ["stats"],
    queryFn: fetchStats,
    refetchInterval: 30000,
    staleTime: 20000,
    refetchOnWindowFocus: false,
  });
  const { data: recentScans } = useQuery({
    queryKey: ["recent-scans"],
    queryFn: fetchRecentScans,
    refetchInterval: 30000,
    staleTime: 20000,
    refetchOnWindowFocus: false,
  });
  const { data: severityDist } = useQuery({
    queryKey: ["severity-dist"],
    queryFn: fetchSeverityDistribution,
    refetchInterval: 60000,
    staleTime: 45000,
    refetchOnWindowFocus: false,
  });
  const { data: moduleFreq } = useQuery({
    queryKey: ["module-freq"],
    queryFn: fetchModuleFrequency,
    refetchInterval: 60000,
    staleTime: 45000,
    refetchOnWindowFocus: false,
  });
  const { data: trendData } = useQuery({
    queryKey: ["trend"],
    queryFn: fetchTrend,
    refetchInterval: 60000,
    staleTime: 45000,
    refetchOnWindowFocus: false,
  });

  const DEFAULT_STATS = [
    {
      label: "Active Scans",
      value: "0",
      delta: "No task active",
      icon: Activity,
      color: "var(--emerald)",
    },
    {
      label: "Critical Findings",
      value: "0",
      delta: "No findings detected",
      icon: AlertTriangle,
      color: "var(--severity-critical)",
    },
    {
      label: "Targets Scanned",
      value: "0",
      delta: "Initial state",
      icon: Server,
      color: "var(--cyber-cyan)",
    },
    {
      label: "Engine Status",
      value: "Offline",
      delta: "Checking connectivity...",
      icon: Cpu,
      color: "var(--severity-medium)",
    },
  ];

  const activeStats: DisplayStat[] = (stats && stats.length > 0 ? stats : DEFAULT_STATS).map(
    (k: DisplayStat | (Record<string, unknown> & { icon: string | LucideIcon })) => ({
      ...(k as DisplayStat),
      icon:
        typeof k.icon === "string" ? ICON_MAP[k.icon as string] || Activity : (k.icon as LucideIcon),
    }),
  );

  const scans = recentScans || [];
  const mFreq = moduleFreq || [];
  const tData = trendData || [];

  const sDist = useMemo(() => {
    const raw = severityDist || [];
    if (raw.length === 0) return [];
    const total = raw.reduce((acc, curr) => acc + (curr.value || 0), 0);
    if (total === 0) {
      return raw.map((s) => ({ ...s, value: 1, originalValue: 0 }));
    }
    return raw.map((s) => ({ ...s, originalValue: s.value }));
  }, [severityDist]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
            Operations <span className="text-emerald">Overview</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Real-time threat intelligence · last sync {new Date().toLocaleTimeString()}
          </p>
        </div>
        <Link
          to="/new-scan"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-emerald/10 text-emerald border border-emerald/25 hover:bg-emerald/15 transition-colors"
        >
          + Initiate Scan
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {activeStats.map((k, i) => (
          <div
            key={k.label}
            className="card-elevated p-4 animate-fade-in"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {k.label}
                </p>
                <p className="mt-2 text-2xl font-semibold" style={{ color: k.color }}>
                  {k.value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{k.delta}</p>
              </div>
              <k.icon className="h-4 w-4 mt-0.5 opacity-40" style={{ color: k.color }} />
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="card-elevated p-6 xl:col-span-2 h-[380px] bg-card/50 backdrop-blur-sm">
          <ChartHeader title="Threat Timeline" subtitle="VULNERABILITIES · 14D" />
          <ResponsiveContainer width="100%" height="88%">
            <AreaChart data={tData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gM" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--severity-medium)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--severity-medium)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gH" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--severity-high)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="var(--severity-high)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gC" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--severity-critical)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="var(--severity-critical)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="1 4"
                stroke="var(--muted-foreground)"
                vertical={true}
                horizontal={true}
                opacity={0.15}
              />
              <XAxis
                dataKey="day"
                stroke="var(--muted-foreground)"
                tick={{ fontSize: 10, fontFamily: "var(--font-mono)", opacity: 0.7 }}
                axisLine={false}
                tickLine={false}
                interval={0}
                dy={10}
              />
              <YAxis
                stroke="var(--muted-foreground)"
                tick={{ fontSize: 10, fontFamily: "var(--font-mono)", opacity: 0.7 }}
                axisLine={false}
                tickLine={false}
                domain={[0, "auto"]}
                dx={-10}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                itemStyle={{ color: "#ffffff", padding: "2px 0" }}
                labelStyle={{
                  color: "var(--muted-foreground)",
                  marginBottom: "4px",
                  fontWeight: "bold",
                }}
                cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
              />
              <Area
                type="monotone"
                dataKey="medium"
                stroke="var(--severity-medium)"
                strokeWidth={2.5}
                fill="url(#gM)"
                animationDuration={1500}
              />
              <Area
                type="monotone"
                dataKey="high"
                stroke="var(--severity-high)"
                strokeWidth={2.5}
                fill="url(#gH)"
                animationDuration={1800}
              />
              <Area
                type="monotone"
                dataKey="critical"
                stroke="var(--severity-critical)"
                strokeWidth={2.5}
                fill="url(#gC)"
                animationDuration={2100}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card-elevated p-4 h-[320px]">
          <ChartHeader title="Severity Distribution" subtitle="All open findings" />
          <ResponsiveContainer width="100%" height="85%">
            <PieChart>
              <Pie
                data={sDist}
                dataKey="value"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
                stroke="none"
              >
                {sDist.map((s) => (
                  <Cell key={s.name} fill={s.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                itemStyle={{ color: "#ffffff" }}
                labelStyle={{ color: "#ffffff" }}
                formatter={(
                  _value: number,
                  name: string,
                  props: { payload: SeverityDist & { originalValue: number } },
                ) => [props.payload.originalValue, name]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-2 -mt-6">
            {sDist.map((s) => (
              <span
                key={s.name}
                className="font-mono text-[10px] flex items-center gap-1 text-muted-foreground"
              >
                <span className="h-2 w-2 rounded-sm" style={{ background: s.color }} />
                {s.name} {s.originalValue}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="card-elevated p-4 h-[300px]">
          <ChartHeader title="Top Modules" subtitle="Hits / 7d" />
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={mFreq} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
              <XAxis type="number" stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} />
              <YAxis
                type="category"
                dataKey="module"
                stroke="var(--muted-foreground)"
                tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
                width={70}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                itemStyle={{ color: "#ffffff" }}
                labelStyle={{ color: "#ffffff" }}
              />
              <Bar dataKey="count" fill="var(--emerald)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card-elevated p-4 xl:col-span-2 overflow-hidden">
          <ChartHeader
            title="Recent Scans"
            subtitle="Last 5 operations"
            right={
              <Link
                to="/vulnerabilities"
                className="text-emerald text-xs font-medium flex items-center gap-1 hover:underline"
              >
                View all <ArrowUpRight className="h-3 w-3" />
              </Link>
            }
          />
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/20">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">
                    ID
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">
                    Target
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">
                    Started
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">
                    Findings
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {scans.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-border/40 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-3 py-2.5">
                      <Link
                        to="/vulnerabilities"
                        className="text-emerald font-mono text-xs font-medium hover:underline"
                      >
                        {s.id}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground truncate max-w-[200px]">
                      {s.target}
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground text-xs">{s.started}</td>
                    <td className="px-3 py-2.5 font-medium">{s.findings}</td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status={s.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <LiveTerminal lines={lines.slice(-30)} height="h-[260px]" title="global engine feed" />
    </div>
  );
}

export { severityColor };
