import { useMemo, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  Server,
  Cpu,
  ArrowUpRight,
  Shield,
  Radar,
  Brain,
  Lock,
  Zap,
  type LucideIcon,
} from "lucide-react";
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
import landingBg from "@/components/deep-eye/landing-bg.png";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — AI Assisted Web Vulnerability Scanner" },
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
  background: "rgba(8, 12, 20, 0.97)",
  border: "1px solid rgba(0,255,163,0.15)",
  borderRadius: "10px",
  fontFamily: "var(--font-mono)",
  fontSize: 12,
  color: "#ffffff",
  boxShadow: "0 8px 32px rgba(0,255,163,0.08)",
};

const FEATURES = [
  {
    icon: Brain,
    title: "AI-Powered Analysis",
    desc: "Groq-accelerated LLMs generate context-aware vulnerability payloads in milliseconds.",
    color: "var(--cyber-cyan)",
  },
  {
    icon: Radar,
    title: "Live Recon Engine",
    desc: "Real-time OSINT gathering, subdomain enumeration, and port scanning.",
    color: "var(--emerald)",
  },
  {
    icon: Shield,
    title: "25+ Vuln Modules",
    desc: "SQLi, XSS, SSRF, CSRF, XXE, LFI, JWT flaws and many more — all automated.",
    color: "var(--severity-high)",
  },
  {
    icon: Lock,
    title: "Compliance Ready",
    desc: "OWASP Top 10 mapped findings with exportable PDF, HTML, and JSON reports.",
    color: "var(--severity-medium)",
  },
];

function useTypingEffect(phrases: string[], speed = 60, pause = 2200) {
  const [display, setDisplay] = useState("");
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = phrases[phraseIdx];
    const timeout = setTimeout(() => {
      if (!deleting) {
        setDisplay(current.slice(0, charIdx + 1));
        if (charIdx + 1 === current.length) {
          setTimeout(() => setDeleting(true), pause);
        } else {
          setCharIdx((c) => c + 1);
        }
      } else {
        setDisplay(current.slice(0, charIdx - 1));
        if (charIdx - 1 === 0) {
          setDeleting(false);
          setPhraseIdx((i) => (i + 1) % phrases.length);
          setCharIdx(0);
        } else {
          setCharIdx((c) => c - 1);
        }
      }
    }, deleting ? speed / 2 : speed);
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, phraseIdx, phrases, speed, pause]);

  return display;
}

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
  const typed = useTypingEffect([
    "AI-Assisted Penetration Testing",
    "Real-Time Threat Intelligence",
    "Automated Vulnerability Scanning",
    "OWASP Top 10 Coverage",
  ]);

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
    { label: "Active Scans", value: "0", delta: "No task active", icon: Activity, color: "var(--emerald)" },
    { label: "Critical Findings", value: "0", delta: "No findings detected", icon: AlertTriangle, color: "var(--severity-critical)" },
    { label: "Targets Scanned", value: "0", delta: "Initial state", icon: Server, color: "var(--cyber-cyan)" },
    { label: "Engine Status", value: "Offline", delta: "Checking connectivity...", icon: Cpu, color: "var(--severity-medium)" },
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
    if (total === 0) return raw.map((s) => ({ ...s, value: 1, originalValue: 0 }));
    return raw.map((s) => ({ ...s, originalValue: s.value }));
  }, [severityDist]);

  return (
    <div className="relative min-h-screen space-y-8">

      {/* ── Background image layer ── */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
        style={{
          backgroundImage: `url(${landingBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          opacity: 0.13,
        }}
      />

      {/* ── Radial glow accents ── */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 10% 20%, rgba(0,255,163,0.07) 0%, transparent 70%), radial-gradient(ellipse 50% 35% at 90% 80%, rgba(0,210,255,0.06) 0%, transparent 70%)",
        }}
      />

      {/* Content above background */}
      <div className="relative z-10 space-y-8">

        {/* ══════════════════════════════════════
            HERO SECTION
        ══════════════════════════════════════ */}
        <section
          className="relative rounded-2xl overflow-hidden border border-emerald/10"
          style={{
            background:
              "linear-gradient(135deg, rgba(0,255,163,0.04) 0%, rgba(0,0,0,0.0) 50%, rgba(0,210,255,0.04) 100%)",
            boxShadow: "0 0 60px rgba(0,255,163,0.04) inset",
          }}
        >
          {/* Animated scan-line sweep */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
            aria-hidden="true"
          >
            <div
              className="absolute left-0 right-0 h-px"
              style={{
                background: "linear-gradient(90deg, transparent, rgba(0,255,163,0.4), transparent)",
                animation: "scan-sweep 4s linear infinite",
                top: "0%",
              }}
            />
          </div>

          <div className="px-8 py-10 md:px-12 md:py-14">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald/25 bg-emerald/5 text-emerald text-xs font-mono font-semibold tracking-widest mb-6 animate-fade-in">
              <Zap className="h-3 w-3" />
              AI-POWERED · SECURITY OPERATIONS CENTER
            </div>

            {/* Main title */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-4 animate-fade-in" style={{ animationDelay: "0.1s" }}>
              <span className="text-foreground">DEEP</span>
              <span
                className="ml-3"
                style={{
                  background: "linear-gradient(90deg, var(--emerald), var(--cyber-cyan))",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                EYE
              </span>
            </h1>

            {/* Typewriter subtitle */}
            <p className="font-mono text-lg md:text-xl text-muted-foreground mb-8 h-8 animate-fade-in" style={{ animationDelay: "0.2s" }}>
              <span className="text-cyber-cyan">//</span>{" "}
              <span style={{ color: "var(--cyber-cyan)" }}>{typed}</span>
              <span className="inline-block w-0.5 h-5 bg-cyber-cyan ml-1 animate-pulse align-middle" />
            </p>

            {/* CTA buttons */}
            <div className="flex flex-wrap gap-3 animate-fade-in" style={{ animationDelay: "0.3s" }}>
              <Link
                to="/new-scan"
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300"
                style={{
                  background: "linear-gradient(135deg, rgba(0,255,163,0.15), rgba(0,255,163,0.05))",
                  border: "1px solid rgba(0,255,163,0.35)",
                  color: "var(--emerald)",
                  boxShadow: "0 0 20px rgba(0,255,163,0.08)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.boxShadow = "0 0 30px rgba(0,255,163,0.2)";
                  (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.boxShadow = "0 0 20px rgba(0,255,163,0.08)";
                  (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                }}
              >
                <Radar className="h-4 w-4 transition-transform group-hover:rotate-12" />
                Initiate Scan
              </Link>
              <Link
                to="/vulnerabilities"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold border border-border/50 text-muted-foreground hover:text-foreground hover:border-border transition-all duration-300 hover:bg-muted/20"
              >
                <Shield className="h-4 w-4" />
                View Findings
              </Link>
              <Link
                to="/recon"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold border border-border/50 text-muted-foreground hover:text-foreground hover:border-border transition-all duration-300 hover:bg-muted/20"
              >
                <Activity className="h-4 w-4" />
                Recon Engine
              </Link>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════
            CAPABILITIES STRIP
        ══════════════════════════════════════ */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className="group relative rounded-xl border border-border/40 p-4 transition-all duration-300 cursor-default animate-fade-in overflow-hidden"
              style={{
                background: "rgba(0,0,0,0.35)",
                backdropFilter: "blur(12px)",
                animationDelay: `${0.05 + i * 0.07}s`,
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = f.color + "55";
                (e.currentTarget as HTMLElement).style.boxShadow = `0 0 24px ${f.color}14`;
                (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "";
                (e.currentTarget as HTMLElement).style.boxShadow = "";
                (e.currentTarget as HTMLElement).style.transform = "";
              }}
            >
              <f.icon className="h-5 w-5 mb-3 transition-transform group-hover:scale-110" style={{ color: f.color }} />
              <div className="text-xs font-semibold mb-1">{f.title}</div>
              <div className="text-[11px] text-muted-foreground leading-relaxed">{f.desc}</div>
            </div>
          ))}
        </section>

        {/* ══════════════════════════════════════
            KPI STAT CARDS
        ══════════════════════════════════════ */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm font-semibold text-muted-foreground uppercase tracking-widest">
                Operations Overview
              </div>
              <div className="text-[11px] text-muted-foreground/60 mt-0.5 font-mono">
                Real-time threat intelligence · last sync {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {activeStats.map((k, i) => (
              <div
                key={k.label}
                className="relative rounded-xl border border-border/40 p-5 transition-all duration-300 animate-fade-in group overflow-hidden"
                style={{
                  background: "rgba(0,0,0,0.4)",
                  backdropFilter: "blur(16px)",
                  animationDelay: `${i * 0.06}s`,
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = k.color + "44";
                  (e.currentTarget as HTMLElement).style.boxShadow = `0 0 28px ${k.color}12`;
                  (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "";
                  (e.currentTarget as HTMLElement).style.boxShadow = "";
                  (e.currentTarget as HTMLElement).style.transform = "";
                }}
              >
                {/* Glow corner */}
                <div
                  className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: `radial-gradient(circle, ${k.color}18 0%, transparent 70%)` }}
                />
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                      {k.label}
                    </p>
                    <p className="mt-2 text-3xl font-bold font-mono" style={{ color: k.color }}>
                      {k.value}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">{k.delta}</p>
                  </div>
                  <div
                    className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-110"
                    style={{ background: k.color + "15", border: `1px solid ${k.color}30` }}
                  >
                    <k.icon className="h-4 w-4" style={{ color: k.color }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ══════════════════════════════════════
            CHARTS ROW
        ══════════════════════════════════════ */}
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div
            className="rounded-xl border border-border/40 p-6 xl:col-span-2 h-[380px] transition-all duration-300 hover:border-emerald/20"
            style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(16px)" }}
          >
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
                <CartesianGrid strokeDasharray="1 4" stroke="var(--muted-foreground)" vertical={true} horizontal={true} opacity={0.1} />
                <XAxis dataKey="day" stroke="var(--muted-foreground)" tick={{ fontSize: 10, fontFamily: "var(--font-mono)", opacity: 0.6 }} axisLine={false} tickLine={false} interval={0} dy={10} />
                <YAxis stroke="var(--muted-foreground)" tick={{ fontSize: 10, fontFamily: "var(--font-mono)", opacity: 0.6 }} axisLine={false} tickLine={false} domain={[0, "auto"]} dx={-10} />
                <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: "#ffffff", padding: "2px 0" }} labelStyle={{ color: "var(--muted-foreground)", marginBottom: "4px", fontWeight: "bold" }} cursor={{ stroke: "var(--border)", strokeWidth: 1 }} />
                <Area type="monotone" dataKey="medium" stroke="var(--severity-medium)" strokeWidth={2.5} fill="url(#gM)" animationDuration={1500} />
                <Area type="monotone" dataKey="high" stroke="var(--severity-high)" strokeWidth={2.5} fill="url(#gH)" animationDuration={1800} />
                <Area type="monotone" dataKey="critical" stroke="var(--severity-critical)" strokeWidth={2.5} fill="url(#gC)" animationDuration={2100} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div
            className="rounded-xl border border-border/40 p-4 h-[320px] transition-all duration-300 hover:border-cyber-cyan/20"
            style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(16px)" }}
          >
            <ChartHeader title="Severity Distribution" subtitle="All open findings" />
            <ResponsiveContainer width="100%" height="85%">
              <PieChart>
                <Pie data={sDist} dataKey="value" innerRadius={55} outerRadius={90} paddingAngle={3} stroke="none">
                  {sDist.map((s) => (<Cell key={s.name} fill={s.color} />))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: "#ffffff" }} labelStyle={{ color: "#ffffff" }} formatter={(_value: number, name: string, props: { payload: SeverityDist & { originalValue: number } }) => [props.payload.originalValue, name]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-2 -mt-6">
              {sDist.map((s) => (
                <span key={s.name} className="font-mono text-[10px] flex items-center gap-1 text-muted-foreground">
                  <span className="h-2 w-2 rounded-sm" style={{ background: s.color }} />
                  {s.name} {s.originalValue}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════
            BOTTOM ROW
        ══════════════════════════════════════ */}
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div
            className="rounded-xl border border-border/40 p-4 h-[300px] transition-all duration-300 hover:border-emerald/20"
            style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(16px)" }}
          >
            <ChartHeader title="Top Modules" subtitle="Hits / 7d" />
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={mFreq} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="module" stroke="var(--muted-foreground)" tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }} width={70} />
                <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: "#ffffff" }} labelStyle={{ color: "#ffffff" }} />
                <Bar dataKey="count" fill="var(--emerald)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div
            className="rounded-xl border border-border/40 p-4 xl:col-span-2 overflow-hidden transition-all duration-300 hover:border-border/70"
            style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(16px)" }}
          >
            <ChartHeader
              title="Recent Scans"
              subtitle="Last 5 operations"
              right={
                <Link to="/vulnerabilities" className="text-emerald text-xs font-medium flex items-center gap-1 hover:underline">
                  View all <ArrowUpRight className="h-3 w-3" />
                </Link>
              }
            />
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border/40 bg-muted/10">
                  <tr>
                    {["ID", "Target", "Started", "Findings", "Status"].map((h) => (
                      <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {scans.map((s) => (
                    <tr key={s.id} className="border-b border-border/30 hover:bg-white/[0.03] transition-colors">
                      <td className="px-3 py-2.5">
                        <Link to="/vulnerabilities" className="text-emerald font-mono text-xs font-medium hover:underline">{s.id}</Link>
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground truncate max-w-[200px]">{s.target}</td>
                      <td className="px-3 py-2.5 text-muted-foreground text-xs">{s.started}</td>
                      <td className="px-3 py-2.5 font-medium">{s.findings}</td>
                      <td className="px-3 py-2.5"><StatusBadge status={s.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Live terminal */}
        <LiveTerminal lines={lines.slice(-30)} height="h-[260px]" title="global engine feed" />
      </div>

      {/* Scan-sweep keyframe */}
      <style>{`
        @keyframes scan-sweep {
          0%   { top: 0%;   opacity: 0; }
          5%   { opacity: 1; }
          95%  { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
}

export { severityColor };
