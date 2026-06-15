import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import {
  Shield,
  Radar,
  Brain,
  Lock,
  Zap,
  ChevronRight,
  Globe,
  Terminal,
  FileText,
  Cpu,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import landingBg from "@/components/deep-eye/landing-bg.png";
import logoImg from "@/components/deep-eye/logo.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AI Assisted Web Vulnerability Scanner" },
      {
        name: "description",
        content:
          "AI Assisted Web Vulnerability Scanner — an AI-powered penetration testing platform with 25+ vulnerability modules, real-time recon, and automated reporting.",
      },
    ],
  }),
  component: LandingPage,
});

/* ─── Typing effect hook ─────────────────────────────────────────── */
function useTypingEffect(phrases: string[], speed = 65, pause = 2400) {
  const [display, setDisplay] = useState("");
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = phrases[phraseIdx];
    const t = setTimeout(
      () => {
        if (!deleting) {
          setDisplay(current.slice(0, charIdx + 1));
          if (charIdx + 1 === current.length) setTimeout(() => setDeleting(true), pause);
          else setCharIdx((c) => c + 1);
        } else {
          setDisplay(current.slice(0, charIdx - 1));
          if (charIdx - 1 === 0) {
            setDeleting(false);
            setPhraseIdx((i) => (i + 1) % phrases.length);
            setCharIdx(0);
          } else setCharIdx((c) => c - 1);
        }
      },
      deleting ? speed / 2 : speed,
    );
    return () => clearTimeout(t);
  }, [charIdx, deleting, phraseIdx, phrases, speed, pause]);

  return display;
}

/* ─── Counter animation hook ────────────────────────────────────── */
function useCountUp(target: number, duration = 1800, start = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number;
    const step = (ts: number) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      setVal(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return val;
}

/* ─── Data ────────────────────────────────────────────────────── */
const FEATURES = [
  {
    icon: Brain,
    title: "AI-Powered Payload Engine",
    desc: "Groq-accelerated LLMs generate context-aware, evasion-optimized vulnerability payloads in real time.",
    color: "#00d2ff",
    glow: "rgba(0,210,255,0.15)",
  },
  {
    icon: Radar,
    title: "Live Reconnaissance",
    desc: "Automated OSINT gathering, subdomain enumeration, DNS records, WHOIS lookup and port scanning.",
    color: "#00ffa3",
    glow: "rgba(0,255,163,0.15)",
  },
  {
    icon: Shield,
    title: "25+ Vuln Modules",
    desc: "SQLi, XSS, SSRF, XXE, CSRF, JWT flaws, IDOR, CORS misconfig, Business Logic — all automated.",
    color: "#ff6b6b",
    glow: "rgba(255,107,107,0.15)",
  },
  {
    icon: Lock,
    title: "Compliance Reports",
    desc: "OWASP Top 10 mapped findings with one-click PDF, HTML, and JSON export for audit-ready reporting.",
    color: "#ffa500",
    glow: "rgba(255,165,0,0.15)",
  },
  {
    icon: Globe,
    title: "Web Crawler",
    desc: "Intelligent spider discovers hidden endpoints, forms, parameters, and APIs across your entire attack surface.",
    color: "#b44dff",
    glow: "rgba(180,77,255,0.15)",
  },
  {
    icon: Terminal,
    title: "Live SOC Terminal",
    desc: "Watch every scan step in real time via WebSocket-powered streaming logs directly in your browser.",
    color: "#00ffa3",
    glow: "rgba(0,255,163,0.15)",
  },
];

const MODULES = [
  "SQL Injection", "XSS", "SSRF", "XXE", "Path Traversal",
  "CSRF", "Open Redirect", "CORS Misconfiguration",
  "JWT Vulnerabilities", "SSTI", "CRLF Injection",
  "Host Header Injection", "LDAP Injection", "LFI / RFI",
  "Command Injection", "Auth Bypass", "Insecure Deserialization",
  "Sensitive Data Exposure", "API Vulnerabilities", "GraphQL",
  "WebSocket Testing", "Business Logic", "File Upload",
  "Broken Auth", "Session Management",
];

const STATS = [
  { value: 25, suffix: "+", label: "Vuln Modules" },
  { value: 45, suffix: "+", label: "Attack Vectors" },
  { value: 3, suffix: "x", label: "AI Providers" },
  { value: 100, suffix: "%", label: "Open Source" },
];

/* ─── Component ──────────────────────────────────────────────── */
function LandingPage() {
  const typed = useTypingEffect([
    "Web Vulnerability Scanner",
    "Penetration Testing Platform",
    "AI-Driven Recon Engine",
    "OWASP Top 10 Auditor",
    "Security Operations Center",
  ]);

  const statsRef = useRef<HTMLDivElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStatsVisible(true); },
      { threshold: 0.3 },
    );
    if (statsRef.current) obs.observe(statsRef.current);
    return () => obs.disconnect();
  }, []);

  const c0 = useCountUp(STATS[0].value, 1600, statsVisible);
  const c1 = useCountUp(STATS[1].value, 1800, statsVisible);
  const c2 = useCountUp(STATS[2].value, 1200, statsVisible);
  const c3 = useCountUp(STATS[3].value, 2000, statsVisible);
  const counts = [c0, c1, c2, c3];

  return (
    <div className="relative min-h-screen bg-[#050a10] text-foreground overflow-x-hidden">

      {/* ── Fixed transparent background ── */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage: `url(${landingBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: 0.12,
        }}
      />
      {/* Radial glows */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 10% 5%, rgba(0,255,163,0.08) 0%, transparent 65%)," +
            "radial-gradient(ellipse 60% 40% at 90% 90%, rgba(0,210,255,0.07) 0%, transparent 65%)",
        }}
      />

      {/* ══════════════════ NAVBAR ══════════════════ */}
      <nav className="relative z-30 flex items-center justify-between px-6 md:px-12 py-5 border-b border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 overflow-hidden rounded-lg border border-emerald/20 shrink-0">
            <img src={logoImg} alt="AI Vuln Scanner" className="h-full w-full object-cover" />
          </div>
          <span className="font-mono text-base font-bold tracking-tight" style={{ color: "var(--emerald)" }}>
            AI·VULN·SCAN
          </span>
          <span className="hidden md:inline font-mono text-[10px] text-muted-foreground border border-border/40 px-2 py-0.5 rounded-full">
            v1.3.0
          </span>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
          {["Features", "Modules", "How It Works"].map((label) => (
            <a
              key={label}
              href={`#${label.toLowerCase().replace(/ /g, "-")}`}
              className="hover:text-foreground transition-colors"
            >
              {label}
            </a>
          ))}
        </div>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
          style={{
            background: "linear-gradient(135deg, rgba(0,255,163,0.15), rgba(0,255,163,0.05))",
            border: "1px solid rgba(0,255,163,0.35)",
            color: "var(--emerald)",
          }}
        >
          Launch Console <ChevronRight className="h-4 w-4" />
        </Link>
      </nav>

      {/* ══════════════════ HERO ══════════════════ */}
      <section className="relative z-10 flex flex-col items-center text-center px-6 pt-24 pb-20 md:pt-32 md:pb-28">
        {/* Pill badge */}
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono font-semibold tracking-widest mb-8 animate-fade-in"
          style={{
            border: "1px solid rgba(0,255,163,0.25)",
            background: "rgba(0,255,163,0.05)",
            color: "var(--emerald)",
          }}
        >
          <Zap className="h-3 w-3" />
          AI · INTELLIGENT · AUTOMATED · SECURE
        </div>

        {/* Main headline */}
        <h1
          className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-[0.95] mb-6 animate-fade-in"
          style={{ animationDelay: "0.1s" }}
        >
          <span className="text-white">AI</span>
          <span
            style={{
              background: "linear-gradient(90deg, #00ffa3 0%, #00d2ff 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              marginLeft: "0.25em",
            }}
          >
            SCANNER
          </span>
        </h1>

        {/* Typewriter */}
        <p
          className="font-mono text-xl md:text-2xl text-muted-foreground mb-4 h-9 animate-fade-in"
          style={{ animationDelay: "0.15s" }}
        >
          <span style={{ color: "var(--cyber-cyan)" }}>//</span>{" "}
          <span style={{ color: "var(--cyber-cyan)" }}>{typed}</span>
          <span
            className="inline-block w-0.5 h-6 ml-1 animate-pulse align-middle"
            style={{ background: "var(--cyber-cyan)" }}
          />
        </p>

        {/* Sub-headline */}
        <p
          className="max-w-2xl text-base md:text-lg text-muted-foreground/80 leading-relaxed mb-10 animate-fade-in"
          style={{ animationDelay: "0.2s" }}
        >
          An open-source, AI-assisted web vulnerability scanner with 25+ attack modules,
          real-time recon, automated payload generation, and one-click compliance-ready reports.
        </p>

        {/* CTAs */}
        <div
          className="flex flex-wrap items-center justify-center gap-4 animate-fade-in"
          style={{ animationDelay: "0.3s" }}
        >
          <Link
            to="/dashboard"
            className="group inline-flex items-center gap-2.5 px-8 py-4 rounded-xl text-base font-bold transition-all duration-300"
            style={{
              background: "linear-gradient(135deg, rgba(0,255,163,0.2), rgba(0,210,255,0.1))",
              border: "1px solid rgba(0,255,163,0.4)",
              color: "var(--emerald)",
              boxShadow: "0 0 30px rgba(0,255,163,0.12), inset 0 1px 0 rgba(255,255,255,0.05)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.boxShadow = "0 0 50px rgba(0,255,163,0.25), inset 0 1px 0 rgba(255,255,255,0.05)";
              (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.boxShadow = "0 0 30px rgba(0,255,163,0.12), inset 0 1px 0 rgba(255,255,255,0.05)";
              (e.currentTarget as HTMLElement).style.transform = "";
            }}
          >
            <Shield className="h-5 w-5 transition-transform group-hover:scale-110" />
            Enter SOC Console
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/new-scan"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl text-base font-semibold border border-white/10 text-muted-foreground hover:text-white hover:border-white/20 hover:bg-white/5 transition-all duration-300"
          >
            <Radar className="h-5 w-5" />
            Start First Scan
          </Link>
        </div>

        {/* Scroll hint */}
        <div className="mt-16 flex flex-col items-center gap-2 text-muted-foreground/40 text-xs font-mono animate-bounce">
          <span>scroll to explore</span>
          <div className="h-8 w-px bg-gradient-to-b from-border/40 to-transparent" />
        </div>
      </section>

      {/* ══════════════════ STATS STRIP ══════════════════ */}
      <section
        ref={statsRef}
        id="stats"
        className="relative z-10 border-y border-white/5"
        style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(16px)" }}
      >
        <div className="max-w-5xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s, i) => (
            <div key={s.label} className="text-center">
              <div
                className="text-4xl md:text-5xl font-black font-mono mb-1"
                style={{
                  background: "linear-gradient(135deg, #00ffa3, #00d2ff)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                {counts[i]}{s.suffix}
              </div>
              <div className="text-sm text-muted-foreground font-semibold uppercase tracking-wider">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ FEATURES ══════════════════ */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 text-xs font-mono text-muted-foreground mb-4">
            <Cpu className="h-3 w-3" /> CAPABILITIES
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4">
            Built for{" "}
            <span
              style={{
                background: "linear-gradient(90deg, #00ffa3, #00d2ff)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Professionals
            </span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Every feature is designed to maximize coverage while minimizing manual effort.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className="group relative rounded-2xl border border-white/5 p-6 transition-all duration-400 animate-fade-in overflow-hidden"
              style={{
                background: "rgba(255,255,255,0.02)",
                backdropFilter: "blur(12px)",
                animationDelay: `${i * 0.08}s`,
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLElement;
                el.style.borderColor = f.color + "44";
                el.style.boxShadow = `0 0 40px ${f.color}18`;
                el.style.transform = "translateY(-3px)";
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLElement;
                el.style.borderColor = "";
                el.style.boxShadow = "";
                el.style.transform = "";
              }}
            >
              {/* Corner glow */}
              <div
                className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: `radial-gradient(circle, ${f.glow} 0%, transparent 70%)` }}
              />
              <div
                className="h-12 w-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                style={{ background: f.color + "18", border: `1px solid ${f.color}33` }}
              >
                <f.icon className="h-6 w-6" style={{ color: f.color }} />
              </div>
              <h3 className="text-base font-bold mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ MODULES TICKER ══════════════════ */}
      <section id="modules" className="relative z-10 py-16 overflow-hidden border-y border-white/5" style={{ background: "rgba(0,0,0,0.3)" }}>
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 text-xs font-mono text-muted-foreground mb-3">
            <AlertTriangle className="h-3 w-3" /> VULNERABILITY MODULES
          </div>
          <h2 className="text-2xl md:text-4xl font-black tracking-tight">
            Complete{" "}
            <span style={{ background: "linear-gradient(90deg, #ff6b6b, #ffa500)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              Attack Coverage
            </span>
          </h2>
        </div>
        {/* Scrolling ticker */}
        <div className="relative">
          <div className="flex gap-3 animate-marquee whitespace-nowrap">
            {[...MODULES, ...MODULES].map((m, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/8 text-sm font-mono text-muted-foreground shrink-0"
                style={{ background: "rgba(255,255,255,0.03)" }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald/60" />
                {m}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ HOW IT WORKS ══════════════════ */}
      <section id="how-it-works" className="relative z-10 max-w-5xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 text-xs font-mono text-muted-foreground mb-4">
            <Zap className="h-3 w-3" /> WORKFLOW
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight">
            How It{" "}
            <span style={{ background: "linear-gradient(90deg, #00ffa3, #00d2ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              Works
            </span>
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { step: "01", icon: Globe, title: "Define Target", desc: "Enter any URL. The scanner crawls the full attack surface — endpoints, parameters, APIs, and forms.", color: "#00ffa3" },
            { step: "02", icon: Brain, title: "AI Scans", desc: "The AI payload engine runs 25+ vulnerability modules, generating evasive, context-aware test payloads.", color: "#00d2ff" },
            { step: "03", icon: FileText, title: "Get Reports", desc: "Download a detailed PDF, HTML, or JSON report with OWASP-mapped findings and remediation guides.", color: "#ffa500" },
          ].map(({ step, icon: Icon, title, desc, color }) => (
            <div key={step} className="relative flex flex-col items-center text-center group">
              <div
                className="relative h-20 w-20 rounded-2xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-1"
                style={{
                  background: `linear-gradient(135deg, ${color}20, ${color}08)`,
                  border: `1px solid ${color}44`,
                  boxShadow: `0 0 30px ${color}10`,
                }}
              >
                <Icon className="h-9 w-9" style={{ color }} />
                <span
                  className="absolute -top-3 -right-3 h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-black font-mono"
                  style={{ background: color, color: "#000" }}
                >
                  {step}
                </span>
              </div>
              <h3 className="text-lg font-bold mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ FINAL CTA ══════════════════ */}
      <section className="relative z-10 px-6 py-24">
        <div
          className="max-w-3xl mx-auto rounded-3xl border border-emerald/20 p-12 text-center"
          style={{
            background: "linear-gradient(135deg, rgba(0,255,163,0.05) 0%, rgba(0,0,0,0) 50%, rgba(0,210,255,0.05) 100%)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 0 80px rgba(0,255,163,0.06) inset",
          }}
        >
          <div className="h-16 w-16 mx-auto mb-6 overflow-hidden rounded-2xl border border-emerald/20">
            <img src={logoImg} alt="AI Vuln Scanner" className="h-full w-full object-cover" />
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4">
            Ready to{" "}
            <span style={{ background: "linear-gradient(90deg, #00ffa3, #00d2ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              Hunt Vulnerabilities?
            </span>
          </h2>
          <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
            Enter the SOC console, initiate your first scan, and let the AI find what manual testers miss.
          </p>
          <Link
            to="/dashboard"
            className="group inline-flex items-center gap-3 px-10 py-4 rounded-xl text-lg font-bold transition-all duration-300"
            style={{
              background: "linear-gradient(135deg, rgba(0,255,163,0.2), rgba(0,210,255,0.1))",
              border: "1px solid rgba(0,255,163,0.4)",
              color: "var(--emerald)",
              boxShadow: "0 0 40px rgba(0,255,163,0.15)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.boxShadow = "0 0 60px rgba(0,255,163,0.3)";
              (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.boxShadow = "0 0 40px rgba(0,255,163,0.15)";
              (e.currentTarget as HTMLElement).style.transform = "";
            }}
          >
            <Shield className="h-6 w-6 transition-transform group-hover:scale-110" />
            Enter SOC Console
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* ══════════════════ FOOTER ══════════════════ */}
      <footer className="relative z-10 border-t border-white/5 px-6 py-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-mono text-sm text-muted-foreground">
            <span style={{ color: "var(--emerald)" }}>●</span>
            AI Assisted Web Vulnerability Scanner · v1.3.0 · AI-Assisted Security Platform
          </div>
          <div className="flex items-center gap-6 text-xs text-muted-foreground/60">
            <span>Intelligent · Automated · Secure</span>
          </div>
        </div>
      </footer>

      {/* Animations */}
      <style>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          opacity: 0;
          animation: fade-in 0.6s ease forwards;
        }
      `}</style>
    </div>
  );
}
