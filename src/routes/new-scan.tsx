import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Play, Square, Pause, Sparkles, Globe } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { useRealScan } from "@/hooks/use-real-scan";
import { LiveTerminal } from "@/components/deep-eye/live-terminal";
import { VULN_MODULES } from "@/lib/mock-data";
import { toast } from "sonner";
import { createScan, terminateScan } from "@/lib/api";

export const Route = createFileRoute("/new-scan")({
  head: () => ({
    meta: [
      { title: "New Scan — AI Assisted Web Vulnerability Scanner" },
      {
        name: "description",
        content:
          "Configure crawl depth, threads, AI providers, and 45+ attack modules then launch a live scan.",
      },
    ],
  }),
  component: NewScan,
});

function NewScan() {
  const [target, setTarget] = useState("");
  const [mode, setMode] = useState("full");
  const [depth, setDepth] = useState([4]);
  const [threads, setThreads] = useState([16]);
  const [osint, setOsint] = useState(true);
  const [subs, setSubs] = useState(true);
  const [authCrawl, setAuthCrawl] = useState(false);
  const [aiPayloads, setAiPayloads] = useState(true);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [currentScanId, setCurrentScanId] = useState<string | null>(null);
  const [enabledModules, setEnabledModules] = useState<string[]>(VULN_MODULES.slice(0, 24));

  const { lines, progress, status: scanStatus } = useRealScan(running && !paused);
  const isFailed = scanStatus?.toLowerCase().includes("failed");

  const handleModeChange = (newMode: string) => {
    if (!newMode) return;
    setMode(newMode);
    if (newMode === "quick") {
      setDepth([2]);
      setThreads([16]);
      setEnabledModules(VULN_MODULES.slice(0, 10));
      setOsint(true);
      setSubs(true);
      setAuthCrawl(false);
      setAiPayloads(false);
    } else if (newMode === "full") {
      setDepth([5]);
      setThreads([32]);
      setEnabledModules(VULN_MODULES.slice(0, 25));
      setOsint(true);
      setSubs(true);
      setAuthCrawl(false);
      setAiPayloads(true);
    } else if (newMode === "deep") {
      setDepth([10]);
      setThreads([64]);
      setEnabledModules([...VULN_MODULES]);
      setOsint(true);
      setSubs(true);
      setAuthCrawl(true);
      setAiPayloads(true);
    }
  };

  const toggleModule = (m: string) =>
    setEnabledModules((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));

  const start = async () => {
    if (!target.trim()) return toast.error("Target URL required");
    try {
      const res = await createScan({
        target,
        mode,
        depth: depth[0],
        threads: threads[0],
        recon: osint,
        ai_payloads: aiPayloads,
        modules: enabledModules,
      });
      setCurrentScanId(res.id);
      setRunning(true);
      setPaused(false);
      toast.success(`Scan dispatched · ${enabledModules.length} modules · ${threads[0]} threads`);
    } catch {
      toast.error("Failed to initiate scan via API");
    }
  };

  const handleAbort = async () => {
    if (currentScanId) {
      try {
        await terminateScan(currentScanId);
      } catch (e) {
        console.error("Failed to terminate backend scan", e);
      }
    }
    setRunning(false);
    setPaused(false);
    setCurrentScanId(null);
    toast("Scan terminated");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
          Configure <span className="text-emerald">Engagement</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Target the surface · tune the engine · arm the AI
        </p>
      </div>

      {/* Target panel — was glass-strong + scanline */}
      <div className="card-elevated rounded-xl p-6">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Target URL
        </Label>
        <div className="mt-2 flex items-center gap-2 card px-3 py-2 border-emerald/25">
          <Globe className="h-4 w-4 text-emerald shrink-0" />
          <Input
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="https://target.example.com"
            className="border-0 bg-transparent text-base font-mono focus-visible:ring-0 px-0"
          />
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div>
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Scan Mode
            </Label>
            <ToggleGroup
              type="single"
              value={mode}
              onValueChange={handleModeChange}
              className="mt-2 grid grid-cols-3 gap-2"
            >
              {["quick", "full", "deep"].map((m) => (
                <ToggleGroupItem
                  key={m}
                  value={m}
                  className="font-mono text-xs uppercase data-[state=on]:bg-emerald/15 data-[state=on]:text-emerald data-[state=on]:border-emerald/40 border border-border rounded-md py-2"
                >
                  {m}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div>
            <div className="flex justify-between">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Crawl Depth
              </Label>
              <span className="font-mono text-xs text-emerald">{depth[0]}</span>
            </div>
            <Slider
              min={1}
              max={10}
              step={1}
              value={depth}
              onValueChange={setDepth}
              className="mt-3"
            />
          </div>

          <div>
            <div className="flex justify-between">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Thread Count
              </Label>
              <span className="font-mono text-xs text-emerald">{threads[0]}</span>
            </div>
            <Slider
              min={1}
              max={64}
              step={1}
              value={threads}
              onValueChange={setThreads}
              className="mt-3"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Passive OSINT", v: osint, set: setOsint },
            { label: "Subdomain Discovery", v: subs, set: setSubs },
            { label: "Auth-aware Crawl", v: authCrawl, set: setAuthCrawl },
            { label: "AI Payload Synthesis", v: aiPayloads, set: setAiPayloads },
          ].map((t) => (
            <label
              key={t.label}
              className="card px-3 py-2.5 flex items-center justify-between cursor-pointer hover:bg-muted/40 transition-colors"
            >
              <span className="text-xs font-medium text-foreground/90">{t.label}</span>
              <Switch checked={t.v} onCheckedChange={t.set} />
            </label>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {!running || isFailed ? (
            <button
              onClick={start}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-emerald/10 text-emerald border border-emerald/25 hover:bg-emerald/15 transition-colors"
            >
              <Play className="h-4 w-4" />
              {isFailed ? "Re-initiate Scan" : "Initiate Scan"}
            </button>
          ) : (
            <>
              <button
                onClick={() => setPaused((p) => !p)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium card border-border hover:bg-muted/50 transition-colors"
              >
                <Pause className="h-4 w-4" /> {paused ? "Resume" : "Pause"}
              </button>
              <button
                onClick={handleAbort}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium card border-border text-[var(--severity-critical)] hover:bg-[var(--severity-critical)]/5 transition-colors"
              >
                <Square className="h-4 w-4" /> Abort
              </button>
            </>
          )}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-emerald" /> {enabledModules.length} modules armed
          </div>
        </div>

        {running && (
          <div className="mt-5">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-muted-foreground">Progress</span>
              <span className="text-emerald font-mono">{progress.toFixed(1)}%</span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Modules */}
        <div className="card-elevated p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm font-semibold">Attack Modules</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {VULN_MODULES.length} available · {enabledModules.length} enabled
              </div>
            </div>
            <button
              onClick={() =>
                setEnabledModules(
                  enabledModules.length === VULN_MODULES.length ? [] : [...VULN_MODULES],
                )
              }
              className="text-xs text-emerald hover:underline font-medium"
            >
              {enabledModules.length === VULN_MODULES.length ? "Deselect all" : "Select all"}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[420px] overflow-y-auto pr-1">
            {VULN_MODULES.map((m) => {
              const on = enabledModules.includes(m);
              return (
                <label
                  key={m}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md border cursor-pointer transition-colors ${on ? "border-emerald/35 bg-emerald/5" : "border-border/60 hover:bg-muted/30"}`}
                >
                  <Checkbox checked={on} onCheckedChange={() => toggleModule(m)} />
                  <span className="font-mono text-xs">{m}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Live feed */}
        <LiveTerminal lines={lines} height="h-[460px]" />
      </div>
    </div>
  );
}
