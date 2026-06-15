import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect, useCallback } from "react";
import { Mail, MessageSquare, Hash, Bell, CheckCircle2, Loader2, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Alerts & Collaboration — AI Assisted Web Vulnerability Scanner" },
      {
        name: "description",
        content:
          "Configure email, Slack, and Discord notifications and severity-based alert rules.",
      },
    ],
  }),
  component: Settings,
});

// Persist alert rules to localStorage
function loadAlertRules(): boolean[] {
  try {
    const saved = localStorage.getItem("deep-eye-alert-rules");
    if (saved) return JSON.parse(saved);
  } catch (err) {
    console.warn("Failed to load alert rules", err);
  }
  return [true, true, true, false, false];
}

function saveAlertRules(rules: boolean[]) {
  localStorage.setItem("deep-eye-alert-rules", JSON.stringify(rules));
}

function loadThreshold(): number[] {
  try {
    const saved = localStorage.getItem("deep-eye-threshold");
    if (saved) return JSON.parse(saved);
  } catch (err) {
    console.warn("Failed to load threshold", err);
  }
  return [2];
}

function saveThreshold(val: number[]) {
  localStorage.setItem("deep-eye-threshold", JSON.stringify(val));
}

function Settings() {
  const [threshold, setThreshold] = useState(loadThreshold);
  const [alertRules, setAlertRules] = useState(loadAlertRules);
  const [testingSending, setTestSending] = useState(false);

  const SEVERITY_LEVELS = ["Info", "Low", "Medium", "High", "Critical"];
  const sevLabel = SEVERITY_LEVELS[threshold[0]];

  const handleThresholdChange = (val: string) => {
    const idx = SEVERITY_LEVELS.indexOf(val);
    if (idx !== -1) {
      const newVal = [idx];
      setThreshold(newVal);
      saveThreshold(newVal);
    }
  };

  const toggleRule = (index: number) => {
    const updated = alertRules.map((v, i) => (i === index ? !v : v));
    setAlertRules(updated);
    saveAlertRules(updated);
  };

  useEffect(() => {
    // Request notification permission if needed
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const handleTestNotification = async () => {
    setTestSending(true);

    // Simulate engine processing
    await new Promise((resolve) => setTimeout(resolve, 1800));
    setTestSending(false);

    // 1. Trigger Browser Notification (OS Level)
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("VulneraX Deep Eye", {
        body: `Test alert dispatched! Threshold: ${sevLabel} · ${alertRules.filter(Boolean).length} rules active.`,
        icon: "/favicon.ico", // Attempt to use app icon
      });
    } else if ("Notification" in window && Notification.permission !== "denied") {
      Notification.requestPermission();
    }

    // 2. Trigger UI Toast
    toast.success("Test alert dispatched to all enabled channels", {
      description: `Severity threshold: ${sevLabel} · ${alertRules.filter(Boolean).length} rules active`,
    });
  };

  const RULE_LABELS = [
    "Notify on scan complete",
    "Notify on new critical CVE match",
    "Notify on subdomain takeover candidate",
    "Daily executive summary digest",
    "Engine errors / dropped jobs",
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
          Alerts &amp; <span className="text-emerald">Collaboration</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Route findings to your team in real time
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Channel
          icon={Mail}
          title="Email (SMTP)"
          tag="primary"
          defaultOn
          fields={[
            { label: "SMTP host", placeholder: "smtp.sendgrid.net", storageKey: "de-email-host" },
            {
              label: "From address",
              placeholder: "alerts@your-domain.com",
              storageKey: "de-email-from",
            },
            {
              label: "Recipients",
              placeholder: "soc@your-domain.com, oncall@...",
              storageKey: "de-email-to",
            },
          ]}
        />
        <Channel
          icon={Hash}
          title="Slack"
          tag="webhook"
          defaultOn
          fields={[
            {
              label: "Webhook URL",
              placeholder: "https://hooks.slack.com/services/...",
              storageKey: "de-slack-url",
            },
            { label: "Channel", placeholder: "#deep-eye-alerts", storageKey: "de-slack-channel" },
          ]}
        />
        <Channel
          icon={MessageSquare}
          title="Discord"
          tag="webhook"
          fields={[
            {
              label: "Webhook URL",
              placeholder: "https://discord.com/api/webhooks/...",
              storageKey: "de-discord-url",
            },
            { label: "Mention role", placeholder: "@SecurityOps", storageKey: "de-discord-role" },
          ]}
        />
      </div>

      {/* Alert rules */}
      <div className="card-elevated p-5">
        <div className="flex items-center gap-2 mb-1">
          <Bell className="h-4 w-4 text-emerald" />
          <div className="font-semibold text-sm">Alert Rules</div>
        </div>
        <div className="text-xs text-muted-foreground uppercase tracking-wider">
          Trigger conditions
        </div>

        <div className="mt-5 space-y-5">
          <div className="max-w-xs">
            <Label className="text-xs mb-2 block text-muted-foreground">
              Minimum severity to alert
            </Label>
            <Select value={sevLabel} onValueChange={handleThresholdChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select level" />
              </SelectTrigger>
              <SelectContent>
                {SEVERITY_LEVELS.map((level) => (
                  <SelectItem key={level} value={level}>
                    {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {RULE_LABELS.map((label, i) => (
            <div
              key={label}
              className="flex items-center justify-between border-t border-border/30 pt-3 first:border-0 first:pt-0"
            >
              <div>
                <div className="text-sm">{label}</div>
                <div className="text-xs text-muted-foreground">
                  Routes through all enabled channels
                </div>
              </div>
              <Switch checked={alertRules[i]} onCheckedChange={() => toggleRule(i)} />
            </div>
          ))}
        </div>

        <button
          onClick={handleTestNotification}
          disabled={testingSending}
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-emerald/10 text-emerald border border-emerald/25 hover:bg-emerald/15 transition-colors disabled:opacity-50"
        >
          {testingSending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Dispatching…
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" /> Send Test Notification
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function Channel({
  icon: Icon,
  title,
  tag,
  fields,
  defaultOn,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  tag: string;
  defaultOn?: boolean;
  fields: { label: string; placeholder: string; storageKey: string }[];
}) {
  const [on, setOn] = useState(() => {
    try {
      const saved = localStorage.getItem(`de-channel-${title}`);
      if (saved !== null) return saved === "true";
    } catch (err) {
      console.warn("Failed to load channel state", err);
    }
    return !!defaultOn;
  });

  const [saving, setSaving] = useState(false);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Load saved values on mount
  const [values, setValues] = useState<Record<string, string>>(() => {
    const loaded: Record<string, string> = {};
    fields.forEach((f) => {
      try {
        loaded[f.storageKey] = localStorage.getItem(f.storageKey) || "";
      } catch {
        loaded[f.storageKey] = "";
      }
    });
    return loaded;
  });

  const handleToggle = (checked: boolean) => {
    setOn(checked);
    localStorage.setItem(`de-channel-${title}`, String(checked));
    toast.info(`${title} ${checked ? "enabled" : "disabled"}`);
  };

  const handleSave = async () => {
    setSaving(true);
    // Save all field values
    fields.forEach((f) => {
      const val = values[f.storageKey] || "";
      localStorage.setItem(f.storageKey, val);
    });
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setSaving(false);
    toast.success(`${title} channel configured`, {
      description: `Settings saved · ${on ? "active" : "paused"}`,
    });
  };

  return (
    <div className="card-elevated p-4 flex flex-col">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 grid place-items-center rounded-md bg-emerald/10 border border-emerald/25">
            <Icon className="h-4 w-4 text-emerald" />
          </div>
          <div>
            <div className="font-semibold text-sm">{title}</div>
            <div className="text-[10px] uppercase text-muted-foreground tracking-wider">{tag}</div>
          </div>
        </div>
        <Switch checked={on} onCheckedChange={handleToggle} />
      </div>
      <div className="mt-4 space-y-3 opacity-100">
        {fields.map((f) => (
          <div key={f.label}>
            <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {f.label}
            </Label>
            <Input
              placeholder={f.placeholder}
              value={values[f.storageKey]}
              onChange={(e) => setValues((prev) => ({ ...prev, [f.storageKey]: e.target.value }))}
              className="mt-1 bg-background/40 border-border/60 font-mono text-[12px]"
              disabled={!on}
            />
          </div>
        ))}
      </div>
      <button
        onClick={handleSave}
        disabled={!on || saving}
        className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald/10 text-emerald border border-emerald/25 hover:bg-emerald/15 transition-colors disabled:opacity-40 self-end"
      >
        {saving ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving…
          </>
        ) : (
          <>
            <Save className="h-3.5 w-3.5" /> Save
          </>
        )}
      </button>
    </div>
  );
}
