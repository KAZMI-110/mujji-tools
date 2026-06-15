import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SEVERITIES, severityColor } from "@/lib/mock-data";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { useQuery } from "@tanstack/react-query";
import { fetchFindings } from "@/lib/api";
import { StatusBadge } from "@/components/deep-eye/status-badge";
import type { Finding } from "@/lib/types";

export const Route = createFileRoute("/vulnerabilities")({
  head: () => ({
    meta: [
      { title: "Vulnerability Modules — AI Assisted Web Vulnerability Scanner" },
      {
        name: "description",
        content:
          "Interactive vulnerability board categorized by severity with API, GraphQL, and WebSocket modules.",
      },
    ],
  }),
  component: Vulns,
});

const FILTERS = [
  "All",
  "API Security",
  "GraphQL",
  "WebSocket",
  "Auth/JWT",
  "Crypto",
  "Business Logic",
];

function VulnerabilityColumn({
  s,
  items,
  onSelect,
}: {
  s: string;
  items: Finding[];
  onSelect: (f: Finding) => void;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const LIMIT = 6;
  const displayItems = isExpanded ? items : items.slice(0, LIMIT);
  const hasMore = items.length > LIMIT;

  return (
    <div className="card p-3 flex flex-col min-h-[400px]">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-border/60">
        <div className="flex items-center gap-2">
          <StatusBadge status={s} />
        </div>
        <span className="text-xs font-medium text-muted-foreground">{items.length}</span>
      </div>
      <div className="space-y-2 overflow-y-auto flex-1">
        {displayItems.map((f) => (
          <button
            key={f.id}
            onClick={() => onSelect(f)}
            className="group w-full text-left card p-3 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
          >
            <div className="flex items-center gap-2 mb-1">
              <div
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{ background: severityColor(s) }}
              />
              <span className="font-mono text-[10px] text-muted-foreground">{f.id}</span>
            </div>
            <h4 className="text-[13px] font-medium leading-snug group-hover:text-emerald transition-colors">
              {f.title}
            </h4>
            <p className="text-xs text-muted-foreground mt-1 truncate">{f.endpoint}</p>
            <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-border/40">
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                {f.module}
              </span>
              <span className="text-[10px] text-muted-foreground">{f.confidence}%</span>
            </div>
          </button>
        ))}
        {items.length === 0 && (
          <div className="text-xs text-muted-foreground/60 text-center py-8">No findings</div>
        )}

        {hasMore && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full py-2 mt-2 text-[11px] font-medium text-emerald hover:bg-emerald/5 border border-dashed border-emerald/20 rounded-md transition-all flex items-center justify-center gap-1.5"
          >
            {isExpanded ? "Show Less" : `+ ${items.length - LIMIT} See More`}
          </button>
        )}
      </div>
    </div>
  );
}

function Vulns() {
  const { data: findingsData } = useQuery({
    queryKey: ["findings"],
    queryFn: fetchFindings,
    refetchInterval: 30000,
    staleTime: 20000,
    refetchOnWindowFocus: false,
    refetchIntervalInBackground: false,
  });

  const findings = useMemo(() => {
    if (findingsData && findingsData.length > 0) {
      return findingsData.map((f: Record<string, unknown>) => ({
        id: f.id || f.scan_id,
        title: f.title || f.type || "Unknown",
        endpoint: f.endpoint || f.url || "N/A",
        severity: (f.severity || "Info").charAt(0).toUpperCase() + (f.severity || "info").slice(1),
        module: f.module || f.type || "Unknown",
        cwe: f.cwe || "",
        confidence: f.confidence || 85,
        ai: f.ai || "Deep Eye",
      }));
    }
    return [];
  }, [findingsData]);

  const [filter, setFilter] = useState("All");
  const [sel, setSel] = useState<Finding | null>(null);

  // Single-pass filter + group
  const { filtered, grouped } = useMemo(() => {
    const result =
      filter === "All"
        ? findings
        : findings.filter((f) => {
            const m = f.module.toLowerCase();
            switch (filter) {
              case "API Security":
                return m.includes("api") || m.includes("idor") || m.includes("cors");
              case "GraphQL":
                return m.includes("graphql");
              case "WebSocket":
                return m.includes("websocket");
              case "Auth/JWT":
                return m.includes("jwt") || m.includes("auth");
              case "Crypto":
                return m.includes("tls") || m.includes("crypto");
              case "Business Logic":
                return m.includes("logic") || m.includes("idor");
              default:
                return true;
            }
          });
    const grouped = SEVERITIES.reduce(
      (acc, s) => {
        acc[s] = result.filter((f) => f.severity === s);
        return acc;
      },
      {} as Record<string, typeof findings>,
    );
    return { filtered: result, grouped };
  }, [filter, findings]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
          Vulnerability <span className="text-emerald">Board</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {filtered.length} active findings · AI-validated
        </p>
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              filter === f
                ? "bg-emerald/15 text-emerald border-emerald/35"
                : "border-border/60 text-muted-foreground hover:text-foreground hover:border-border"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Severity columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {SEVERITIES.map((s) => (
          <VulnerabilityColumn key={s} s={s} items={grouped[s] || []} onSelect={setSel} />
        ))}

        {/* Previous implementation (commented out)
        {SEVERITIES.map((s) => {
          const items = grouped[s] || [];
          return (
            <div key={s} className="card p-3 flex flex-col min-h-[400px]">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-border/60">
                <div className="flex items-center gap-2">
                  <StatusBadge status={s} />
                </div>
                <span className="text-xs font-medium text-muted-foreground">{items.length}</span>
              </div>
              <div className="space-y-2 overflow-y-auto flex-1">
                {items.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setSel(f)}
                    className="group w-full text-left card p-3 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: severityColor(s) }} />
                      <span className="font-mono text-[10px] text-muted-foreground">{f.id}</span>
                    </div>
                    <h4 className="text-[13px] font-medium leading-snug group-hover:text-emerald transition-colors">{f.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1 truncate">{f.endpoint}</p>
                    <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-border/40">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{f.module}</span>
                      <span className="text-[10px] text-muted-foreground">{f.confidence}%</span>
                    </div>
                  </button>
                ))}
                {items.length === 0 && (
                  <div className="text-xs text-muted-foreground/60 text-center py-8">No findings</div>
                )}
              </div>
            </div>
          );
        })}
        */}
      </div>

      <Sheet open={!!sel} onOpenChange={(o) => !o && setSel(null)}>
        <SheetContent className="bg-background border-border w-full sm:max-w-xl overflow-y-auto">
          {sel && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2 mb-2">
                  <StatusBadge status={sel.severity} />
                  <span className="text-xs text-muted-foreground font-mono">
                    · {sel.id} · {sel.cwe}
                  </span>
                </div>
                <SheetTitle className="text-xl">{sel.title}</SheetTitle>
                <SheetDescription className="text-emerald font-mono text-xs">
                  {sel.endpoint}
                </SheetDescription>
              </SheetHeader>
              <div className="mt-6 space-y-5">
                <Section title="AI Analysis">
                  <p className="text-xs text-muted-foreground mb-2">
                    model: {sel.ai} · confidence {sel.confidence}%
                  </p>
                  <p className="text-sm text-foreground/85">
                    The endpoint reflects unsanitized input into a downstream subsystem. Observed
                    behaviour matches the {sel.module.toLowerCase()} signature with high confidence.
                  </p>
                </Section>
                <Section title="Proof of Concept">
                  <pre className="card p-3 font-mono text-[11px] overflow-x-auto">
                    {`POST ${sel.endpoint} HTTP/1.1
Host: target.acme.io
Content-Type: application/json

{"q": "' OR sleep(5)--"}`}
                  </pre>
                </Section>
                <Section title="Remediation">
                  <ul className="list-disc list-inside text-sm text-foreground/85 space-y-1">
                    <li>Use parameterized queries / prepared statements.</li>
                    <li>Apply allow-list validation at the boundary.</li>
                    <li>Enable WAF rule pack DEEPEYE-{sel.cwe.replace("CWE-", "")}.</li>
                  </ul>
                </Section>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald mb-2">{title}</h3>
      {children}
    </div>
  );
}
