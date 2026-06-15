import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Star, Upload, Puzzle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/plugins")({
  head: () => ({
    meta: [
      { title: "Plugin Manager — AI Assisted Web Vulnerability Scanner" },
      {
        name: "description",
        content: "Extend the AI Assisted Web Vulnerability Scanner with a marketplace of community and custom-built attack plugins.",
      },
    ],
  }),
  component: Plugins,
});

const INITIAL_PLUGINS = [
  {
    name: "AWS S3 Hunter",
    author: "@cloudcat",
    version: "2.1.0",
    category: "Cloud",
    installs: "12.4k",
    rating: 4.8,
    installed: true,
    verified: true,
    desc: "Discovers misconfigured S3 buckets, IAM leaks, and exposed endpoints.",
  },
  {
    name: "JWT Forge Pro",
    author: "@h4ck3r",
    version: "1.7.3",
    category: "Auth",
    installs: "8.1k",
    rating: 4.7,
    installed: true,
    verified: true,
    desc: "Advanced JWT manipulation: alg-confusion, kid-injection, key-cracking.",
  },
  {
    name: "GraphQL Goat",
    author: "@apicrew",
    version: "0.9.4",
    category: "API",
    installs: "3.2k",
    rating: 4.5,
    installed: false,
    verified: true,
    desc: "Schema-aware GraphQL fuzzer with batching and alias-overload tests.",
  },
  {
    name: "WebSocket Wraith",
    author: "@nightowl",
    version: "1.0.0",
    category: "Realtime",
    installs: "1.1k",
    rating: 4.4,
    installed: false,
    verified: false,
    desc: "Hijack, replay, and fuzz WebSocket streams in real time.",
  },
  {
    name: "K8s Kraken",
    author: "@orchestrator",
    version: "3.0.1",
    category: "Cloud",
    installs: "5.6k",
    rating: 4.9,
    installed: false,
    verified: true,
    desc: "Kubernetes API surface mapping & RBAC privilege escalation paths.",
  },
  {
    name: "Business Logic Bot",
    author: "@deepeye-labs",
    version: "2.4.0",
    category: "Logic",
    installs: "9.7k",
    rating: 4.8,
    installed: true,
    verified: true,
    desc: "AI-driven workflow abuse: race conditions, coupon stacking, IDOR chains.",
  },
  {
    name: "SAML Slayer",
    author: "@idpwizard",
    version: "1.2.0",
    category: "Auth",
    installs: "2.8k",
    rating: 4.3,
    installed: false,
    verified: true,
    desc: "XSW, signature-wrapping and assertion-replay against SAML IdPs.",
  },
  {
    name: "Crypto Inspector",
    author: "@aesghost",
    version: "0.6.2",
    category: "Crypto",
    installs: "1.9k",
    rating: 4.2,
    installed: false,
    verified: false,
    desc: "Detects weak ciphers, ECB usage, predictable IVs and oracle padding.",
  },
];

const ALLOWED_EXTENSIONS = [".js", ".ts", ".zip", ".py", ".wasm"];

function Plugins() {
  const [list, setList] = useState(INITIAL_PLUGINS);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggle = (name: string) =>
    setList(list.map((p) => (p.name === name ? { ...p, installed: !p.installed } : p)));

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      toast.error(`Invalid file type. Allowed: ${ALLOWED_EXTENSIONS.join(", ")}`);
      // Reset input so the same file can be selected again
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Derive a plugin name from the filename
    const pluginName = file.name
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

    // Add the custom plugin to the list
    const newPlugin = {
      name: pluginName,
      author: "@you",
      version: "1.0.0",
      category: "Custom",
      installs: "0",
      rating: 0,
      installed: true,
      verified: false,
      desc: `Custom plugin uploaded from ${file.name} (${(file.size / 1024).toFixed(1)} KB).`,
    };

    setList((prev) => [newPlugin, ...prev]);
    toast.success(`Plugin "${pluginName}" uploaded and enabled`, {
      description: `${file.name} · ${(file.size / 1024).toFixed(1)} KB · awaiting verification`,
    });

    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const installed = list.filter((p) => p.installed);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
            Plugin <span className="text-emerald">Marketplace</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Extend the engine · {list.length} plugins · {installed.length} installed
          </p>
        </div>
        <button
          onClick={handleUploadClick}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-emerald/10 text-emerald border border-emerald/25 hover:bg-emerald/15 transition-colors"
        >
          <Upload className="h-4 w-4" /> Upload Plugin
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_EXTENSIONS.join(",")}
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      <Tabs defaultValue="browse">
        <TabsList>
          <TabsTrigger value="browse" className="text-xs">
            Browse
          </TabsTrigger>
          <TabsTrigger value="installed" className="text-xs">
            Installed ({installed.length})
          </TabsTrigger>
          <TabsTrigger value="updates" className="text-xs">
            Updates
          </TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="mt-4">
          <Grid items={list} toggle={toggle} />
        </TabsContent>
        <TabsContent value="installed" className="mt-4">
          <Grid items={installed} toggle={toggle} />
        </TabsContent>
        <TabsContent value="updates" className="mt-4">
          <div className="card-elevated p-8 text-center text-sm text-muted-foreground">
            <Puzzle className="h-6 w-6 mx-auto mb-2 text-emerald" />
            All plugins are up-to-date.
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Grid({ items, toggle }: { items: typeof INITIAL_PLUGINS; toggle: (n: string) => void }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {items.map((p) => (
        <div key={p.name} className="card-elevated p-4 flex flex-col">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 grid place-items-center rounded-md bg-emerald/10 border border-emerald/25">
                <Puzzle className="h-4 w-4 text-emerald" />
              </div>
              <div>
                <div className="font-semibold text-sm flex items-center gap-1.5">
                  {p.name}
                  {p.verified && <ShieldCheck className="h-3.5 w-3.5 text-emerald" />}
                </div>
                <div className="text-[10px] text-muted-foreground">
                  {p.author} · v{p.version}
                </div>
              </div>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded border border-border/60 text-muted-foreground">
              {p.category}
            </span>
          </div>
          <p className="text-[12px] text-foreground/80 mt-3 flex-1">{p.desc}</p>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Star className="h-3 w-3 text-[var(--severity-medium)] fill-current" />
                {p.rating || "—"}
              </span>
              <span>{p.installs}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground">
                {p.installed ? "Enabled" : "Install"}
              </span>
              <Switch checked={p.installed} onCheckedChange={() => toggle(p.name)} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
