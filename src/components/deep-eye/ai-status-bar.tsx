import { Activity } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface ProviderStatus {
  name: string;
  status: "online" | "offline" | "degraded";
  latency: string;
}

export function AiStatusBar() {
  const { data } = useQuery({
    queryKey: ["ai-status"],
    queryFn: async () => {
      const res = await fetch("http://localhost:8000/api/ai-status");
      if (!res.ok) throw new Error("Failed to fetch AI status");
      return res.json() as Promise<{ providers: ProviderStatus[] }>;
    },
    refetchInterval: 60000, // Poll every 60s — was 10s
    staleTime: 45000,
    refetchOnWindowFocus: false,
  });

  const providers = data?.providers || [
    { name: "OPENAI", status: "offline", latency: "—" },
    { name: "GROK", status: "offline", latency: "—" },
    { name: "OLLAMA", status: "offline", latency: "—" },
    { name: "CLAUDE", status: "offline", latency: "—" },
  ];

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald/5 border border-emerald/20">
        <Activity className="h-3 w-3 text-emerald" />
        <span className="text-[10px] font-mono text-emerald uppercase tracking-wider">
          AI Gateway
        </span>
      </div>
      <div className="flex items-center gap-3">
        {providers.map((p) => (
          <div
            key={p.name}
            className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-muted/40 border border-border/50"
          >
            <div className="flex items-center gap-1.5">
              <div
                className={`h-1.5 w-1.5 rounded-full ${
                  p.status === "online"
                    ? "bg-emerald pulse-dot"
                    : p.status === "degraded"
                      ? "bg-[var(--severity-medium)]"
                      : "bg-muted-foreground/40"
                }`}
              />
              <span className="text-[10px] font-bold font-mono text-foreground/80">{p.name}</span>
            </div>
            <span
              className={`text-[10px] font-mono ${p.status === "online" ? "text-muted-foreground" : "text-muted-foreground/40"}`}
            >
              {p.latency}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
