import { createFileRoute } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { Globe, Server, Network, Search, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ReconData } from "@/lib/types";

export const Route = createFileRoute("/recon")({
  head: () => ({
    meta: [
      { title: "Advanced Recon (OSINT) — AI Assisted Web Vulnerability Scanner" },
      {
        name: "description",
        content:
          "Passive OSINT, subdomain discovery, WHOIS, DNS, tech-stack fingerprint, and leaked credentials.",
      },
    ],
  }),
  component: Recon,
});

function Recon() {
  const [target, setTarget] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ReconData | null>(null);

  const runRecon = useCallback(async () => {
    if (!target.trim()) {
      toast.error("Enter a target domain or URL");
      return;
    }
    setLoading(true);
    setData(null);
    toast.info(`Running OSINT recon on ${target}…`);
    try {
      const res = await fetch(
        `http://localhost:8000/api/recon?target=${encodeURIComponent(target)}`,
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Recon module failed");
      }
      setData(await res.json());
      toast.success("Reconnaissance complete");
    } catch (err) {
      const error = err as Error;
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }, [target]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
          Advanced <span className="text-emerald">Recon</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Passive intelligence · zero-touch fingerprinting
        </p>
      </div>

      {/* Search bar — was glass-strong */}
      <div className="card-elevated p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            placeholder="Enter target domain (e.g. example.com)"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runRecon()}
            className="flex-1 font-mono text-sm"
          />
          <button
            onClick={runRecon}
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium bg-emerald/10 text-emerald border border-emerald/25 hover:bg-emerald/15 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Processing…
              </>
            ) : (
              <>
                <Search className="h-4 w-4" /> Run Recon
              </>
            )}
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="card-elevated p-8 text-center animate-fade-in">
          <Loader2 className="h-8 w-8 mx-auto mb-4 text-emerald animate-spin" />
          <div className="text-base font-medium">Executing Reconnaissance Modules</div>
          <p className="text-sm text-muted-foreground mt-1">
            Crawling DNS records, WHOIS databases, and tech stacks…
          </p>
        </div>
      )}

      {/* Results */}
      {data && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 animate-fade-in">
          <ReconCard icon={Globe} title="WHOIS" sub="Ownership intel">
            <KV k="Domain" v={data.domain || target} />
            <KV k="IP" v={data.ip || "—"} />
            <KV k="Server" v={data.server || "—"} />
          </ReconCard>
          <ReconCard icon={Network} title="DNS" sub="Resolution map">
            {data.dns &&
              Object.entries(data.dns).map(([k, v]) => (
                <KV key={k} k={k.toUpperCase()} v={Array.isArray(v) ? v[0] : (v as string)} />
              ))}
          </ReconCard>
          <ReconCard icon={Server} title="Tech Stack" sub="Fingerprint">
            <div className="flex flex-wrap gap-1.5 mt-1">
              {data.technologies?.map((t: string) => (
                <span
                  key={t}
                  className="px-2 py-0.5 rounded border border-emerald/30 text-emerald font-mono text-[11px]"
                >
                  {t}
                </span>
              )) || <span className="text-sm text-muted-foreground">No tech fingerprinted</span>}
            </div>
          </ReconCard>
        </div>
      )}
    </div>
  );
}

function ReconCard({
  icon: Icon,
  title,
  sub,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  sub: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card-elevated p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-sm font-semibold">{title}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>
        </div>
        <Icon className="h-4 w-4 text-emerald opacity-60" />
      </div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function KV({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between font-mono text-xs border-b border-border/30 pb-1.5 last:border-0">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-right ml-2 truncate">{v}</span>
    </div>
  );
}
