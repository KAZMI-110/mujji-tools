# Modern Style & Component Code (Copy-Paste Ready)

## Updated styles.css

Replace your current `src/styles.css` with this:

```css
@import "tailwindcss" source(none);
@source "../src";
@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap");

@custom-variant dark (&:is(.dark *));

@theme inline {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --radius-sm: 0.375rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  --radius-xl: 1rem;

  /* Simplified color palette */
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-border: var(--border);

  /* Functional colors only */
  --color-accent: var(--accent);
  --color-danger: var(--danger);
  --color-warning: var(--warning);
  --color-success: var(--success);
}

:root {
  --radius: 0.75rem;

  /* Darker, less saturated palette */
  --background: oklch(0.15 0.02 250);
  --foreground: oklch(0.98 0.01 0);
  --card: oklch(0.2 0.02 250);
  --card-foreground: oklch(0.98 0.01 0);
  --muted: oklch(0.24 0.02 250);
  --muted-foreground: oklch(0.65 0.02 220);
  --border: oklch(0.25 0.02 250 / 0.3);

  /* Reduced saturation for accents */
  --accent: oklch(0.65 0.12 160); /* Muted emerald */
  --danger: oklch(0.6 0.16 25); /* Muted red */
  --warning: oklch(0.75 0.12 80); /* Muted amber */
  --success: oklch(0.68 0.14 160); /* Muted green */
}

@layer base {
  * {
    border-color: var(--color-border);
  }

  html,
  body {
    background-color: var(--color-background);
    color: var(--color-foreground);
    font-family: var(--font-sans);
  }

  /* Minimal background (no loud gradients) */
  body {
    background-color: var(--color-background);
    /* Optional: very subtle gradient */
    background-image: radial-gradient(
      ellipse 80% 50% at 20% 0%,
      oklch(0.65 0.12 160 / 0.04),
      transparent 50%
    );
    background-attachment: fixed;
    background-size: 100% 100%;
    min-height: 100vh;
  }
}

@layer utilities {
  /* Card system (replace glass) */
  .card {
    background: var(--color-card);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
  }

  .card-elevated {
    background: var(--color-card);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow:
      0 1px 3px rgb(0 0 0 / 0.12),
      0 1px 2px rgb(0 0 0 / 0.24);
  }

  .card-accent {
    background: var(--color-card);
    border: 1px solid var(--color-border);
    border-left: 3px solid var(--color-accent);
    border-radius: var(--radius-lg);
  }

  /* Typography utilities */
  .text-accent {
    color: var(--color-accent);
  }
  .text-danger {
    color: var(--color-danger);
  }
  .text-warning {
    color: var(--color-warning);
  }
  .text-success {
    color: var(--color-success);
  }

  .bg-accent {
    background-color: var(--color-accent);
  }
  .bg-danger {
    background-color: var(--color-danger);
  }
  .bg-warning {
    background-color: var(--color-warning);
  }
  .bg-success {
    background-color: var(--color-success);
  }

  /* Status badge utility */
  .badge-accent {
    background-color: var(--color-accent) / 10%;
    color: var(--color-accent);
    font-weight: 500;
  }

  .badge-danger {
    background-color: var(--color-danger) / 10%;
    color: var(--color-danger);
    font-weight: 500;
  }

  .badge-warning {
    background-color: var(--color-warning) / 10%;
    color: var(--color-warning);
    font-weight: 500;
  }

  .badge-success {
    background-color: var(--color-success) / 10%;
    color: var(--color-success);
    font-weight: 500;
  }

  /* Minimal animations */
  @keyframes fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes slide-up {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .animate-fade-in {
    animation: fade-in 0.3s ease-out;
  }

  .animate-slide-up {
    animation: slide-up 0.3s ease-out;
  }

  /* Loading pulse (only for active elements) */
  @keyframes pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
    }
  }

  .animate-pulse-light {
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  /* Smooth transitions */
  .transition-smooth {
    transition:
      background-color 0.2s ease,
      color 0.2s ease,
      border-color 0.2s ease;
  }
}

/* Respect motion preferences */
@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
}
```

---

## Button Component (Modern)

Replace `src/components/ui/button.tsx`:

```tsx
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 disabled:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-accent text-background hover:bg-accent/90 active:bg-accent/80",
        secondary: "bg-muted text-foreground hover:bg-muted/80 active:bg-muted/70",
        outline: "border border-border hover:bg-muted/50 active:bg-muted/70",
        ghost: "hover:bg-muted/50 active:bg-muted/70",
        danger: "bg-danger text-background hover:bg-danger/90 active:bg-danger/80",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        default: "h-9 px-4 py-2",
        lg: "h-10 px-6",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
```

---

## Dashboard KPI Cards (Clean)

Replace in `src/routes/index.tsx`:

```tsx
function Dashboard() {
  // ... existing code ...

  return (
    <div className="space-y-6">
      {/* ... header ... */}

      {/* KPIs - Clean version */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {activeStats.map((k) => (
          <div key={k.label} className="card-elevated p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {k.label}
                </p>
                <p className="mt-2 text-2xl font-semibold">{k.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{k.delta}</p>
              </div>
              <div className="opacity-40">
                <k.icon className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts remain same but update card classes */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="card-elevated p-4 xl:col-span-2 h-[320px]">{/* ... chart ... */}</div>
        {/* ... rest ... */}
      </div>
    </div>
  );
}
```

---

## Vulnerability Cards (Modern)

Replace in `src/routes/vulnerabilities.tsx`:

```tsx
function Vulns() {
  // ... existing code ...

  return (
    <div className="space-y-6">
      {/* ... header ... */}

      {/* Filter chips */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === f
                ? "bg-accent text-background"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Severity columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {counts.map(({ s, n }) => (
          <div key={s} className="card p-3 flex flex-col min-h-[400px]">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full" style={{ background: severityColor(s) }} />
                <span className="text-xs font-semibold uppercase text-foreground">{s}</span>
              </div>
              <span className="text-xs text-muted-foreground font-medium">{n}</span>
            </div>

            <div className="space-y-2 overflow-y-auto flex-1">
              {filtered
                .filter((f) => f.severity === s)
                .map((f) => (
                  <VulnCard key={f.id} finding={f} severity={s} onClick={() => setSel(f)} />
                ))}
              {n === 0 && (
                <div className="text-center py-8 text-muted-foreground text-xs">No findings</div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Sheet for details */}
      <Sheet open={!!sel} onOpenChange={(o) => !o && setSel(null)}>
        <SheetContent className="card w-full sm:max-w-xl overflow-y-auto">
          {sel && <VulnDetail finding={sel} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}

// Separate component for finding card
function VulnCard({ finding, severity, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left card p-3 transition-colors hover:bg-muted/60 active:bg-muted/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent group"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="h-1.5 w-1.5 rounded-full shrink-0"
            style={{ background: severityColor(severity) }}
          />
          <span className="text-xs font-semibold uppercase text-muted-foreground group-hover:text-foreground transition-colors">
            {finding.id}
          </span>
        </div>
      </div>

      <h4 className="text-sm font-semibold group-hover:text-accent transition-colors line-clamp-2">
        {finding.title}
      </h4>

      <p className="text-xs text-muted-foreground mt-1 truncate">{finding.endpoint}</p>

      <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-border/50">
        <span className="text-xs px-2 py-1 rounded-md bg-muted text-muted-foreground">
          {finding.module}
        </span>
        <span className="text-xs text-muted-foreground">{finding.confidence}%</span>
      </div>
    </button>
  );
}

// Detail view component
function VulnDetail({ finding }: any) {
  return (
    <>
      <SheetHeader>
        <div className="flex items-center gap-2 mb-2">
          <div
            className="h-2 w-2 rounded-full"
            style={{ background: severityColor(finding.severity) }}
          />
          <span
            className="text-xs font-semibold uppercase"
            style={{ color: severityColor(finding.severity) }}
          >
            {finding.severity}
          </span>
          <span className="text-xs text-muted-foreground">· {finding.id}</span>
        </div>
        <SheetTitle className="text-xl mt-2">{finding.title}</SheetTitle>
        <SheetDescription>{finding.endpoint}</SheetDescription>
      </SheetHeader>

      <div className="mt-6 space-y-4">
        <Section title="Overview">
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-muted-foreground font-medium">Module</p>
              <p className="mt-1">{finding.module}</p>
            </div>
            <div>
              <p className="text-muted-foreground font-medium">Confidence</p>
              <p className="mt-1">{finding.confidence}%</p>
            </div>
            <div>
              <p className="text-muted-foreground font-medium">CWE</p>
              <p className="mt-1">{finding.cwe}</p>
            </div>
          </div>
        </Section>

        <Section title="Details">
          <p className="text-sm text-muted-foreground">
            The endpoint reflects unsanitized input into a downstream subsystem. Observed behavior
            matches the {finding.module.toLowerCase()} signature with high confidence.
          </p>
        </Section>

        <Section title="Proof of Concept">
          <pre className="card p-3 text-xs font-mono overflow-x-auto">
            {`POST ${finding.endpoint} HTTP/1.1
Host: target.acme.io
Content-Type: application/json

{"q": "' OR sleep(5)--"}`}
          </pre>
        </Section>

        <Section title="Remediation">
          <ul className="text-sm space-y-2 text-muted-foreground">
            <li>• Use parameterized queries / prepared statements.</li>
            <li>• Apply allow-list validation at the boundary.</li>
            <li>• Enable WAF rule pack DEEPEYE-{finding.cwe.replace("CWE-", "")}.</li>
          </ul>
        </Section>
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-wider text-accent mb-2">{title}</h3>
      {children}
    </div>
  );
}
```

---

## Table Component (Reusable)

Add to `src/components/ui/table.tsx`:

```tsx
import * as React from "react";

const Table = React.forwardRef<HTMLTableElement, React.HTMLAttributes<HTMLTableElement>>(
  ({ className, ...props }, ref) => (
    <div className="w-full overflow-x-auto">
      <table ref={ref} className={`w-full text-sm ${className}`} {...props} />
    </div>
  ),
);
Table.displayName = "Table";

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead ref={ref} className={`border-b border-border bg-muted/30 ${className}`} {...props} />
));
TableHeader.displayName = "TableHeader";

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => <tbody ref={ref} className={className} {...props} />);
TableBody.displayName = "TableBody";

const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      className={`border-b border-border/50 hover:bg-muted/30 transition-colors ${className}`}
      {...props}
    />
  ),
);
TableRow.displayName = "TableRow";

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={`px-4 py-3 text-left text-xs font-semibold text-muted-foreground ${className}`}
    {...props}
  />
));
TableHead.displayName = "TableHead";

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td ref={ref} className={`px-4 py-3 ${className}`} {...props} />
));
TableCell.displayName = "TableCell";

export { Table, TableHeader, TableBody, TableHead, TableRow, TableCell };
```

---

## Status Badge Component

Add to `src/components/ui/status-badge.tsx`:

```tsx
interface StatusBadgeProps {
  status: "complete" | "running" | "failed" | "pending";
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variants = {
    complete: "badge-success",
    running: "badge-accent",
    failed: "badge-danger",
    pending: "badge-warning",
  };

  const labels = {
    complete: "Complete",
    running: "Running",
    failed: "Failed",
    pending: "Pending",
  };

  return (
    <span className={`px-2.5 py-1 rounded-md text-xs font-medium ${variants[status]} ${className}`}>
      {labels[status]}
    </span>
  );
}
```

---

## Usage in Dashboard

```tsx
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";

function RecentScans() {
  return (
    <div className="card-elevated p-4">
      <h3 className="text-sm font-semibold mb-4">Recent Scans</h3>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Scan ID</TableHead>
            <TableHead>Target</TableHead>
            <TableHead>Findings</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {scans.map((scan) => (
            <TableRow key={scan.id}>
              <TableCell className="font-medium text-accent">{scan.id}</TableCell>
              <TableCell className="text-muted-foreground">{scan.target}</TableCell>
              <TableCell>{scan.findings}</TableCell>
              <TableCell>
                <StatusBadge status={scan.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
```

---

## Summary of Changes

| Area       | Before                               | After                             |
| ---------- | ------------------------------------ | --------------------------------- |
| Cards      | `.glass` with blur(14px)             | `.card` flat, clean               |
| Effects    | Text glow, shadows everywhere        | Minimal, functional               |
| Colors     | 4 accent colors (emerald, cyan, etc) | 1 accent + danger/warning/success |
| Typography | Monospace everywhere                 | Sans-serif, use code only for IDs |
| Animation  | Staggered cascade                    | Quick 0.3s entrance               |
| Badges     | Bare outline                         | Colored bg + semantic             |
| Tables     | Cramped, no hover                    | Proper spacing, hover states      |

All components work with Tailwind. Copy-paste and adjust colors as needed.
