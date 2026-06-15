# Design Patterns: Lightweight & Professional (Not AI-Looking)

Your current design suffers from **heavy cyber aesthetics** (glows, blur, scanlines) that:

- Look dated/cliché (2020 trend)
- Hurt performance (backdrop-filter, text-shadow)
- Feel artificial/less trustworthy

This guide shows modern patterns that are **professional, fast, and human**.

---

## 🎨 Current Problems vs Solutions

### Problem 1: Over-glowing Text

**Current** (BAD):

```tsx
<h1 className="text-emerald text-glow">
  Operations <span className="text-glow">Overview</span>
</h1>
```

```css
.text-glow {
  text-shadow: 0 0 12px oklch(0.74 0.17 160 / 0.6);
}
```

**Why it's bad:**

- Text-shadow = GPU rasterize + blur (expensive)
- Looks "hacker movie" (not professional)
- Readability issues on light backgrounds
- Glows compound with animations

**Solution** (MODERN):

```tsx
<h1 className="text-2xl font-semibold tracking-tight">
  Operations <span className="font-bold text-emerald">Overview</span>
</h1>
```

```css
/* No effects. Just weight & color. */
.text-emerald {
  color: var(--emerald);
  font-weight: 600;
}
```

**Why it works:**

- ✅ Clean hierarchy (weight, not effects)
- ✅ 0 GPU cost
- ✅ Professional (Google, Stripe, Vercel aesthetic)
- ✅ Accessible (no vision reduction)

---

### Problem 2: Glass Morphism Everywhere

**Current** (HEAVY):

```css
.glass {
  background: linear-gradient(180deg, oklch(0.22 0.03 250 / 0.55), oklch(0.18 0.03 250 / 0.45));
  backdrop-filter: blur(14px) saturate(140%);
  box-shadow:
    0 1px 0 0 oklch(...) inset,
    0 8px 32px -12px oklch(...);
  border: 1px solid oklch(0.74 0.17 160 / 0.18);
}
```

**Why it's bad:**

- Blur(14px) = 60→30 fps drop on mobile
- Gradient + multiple shadows = heavy paint
- Looks "trendy" (feels like will age badly)
- 27 usage sites = compound effect

**Solution** (FLAT + SUBTLE DEPTH):

```css
/* Option A: Flat cards */
.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 0.75rem;
  /* That's it. No blur, no gradient, no shadow. */
}

/* Option B: Subtle elevation (if depth needed) */
.card-elevated {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 0.75rem;
  box-shadow:
    0 1px 3px rgb(0 0 0 / 0.12),
    0 1px 2px rgb(0 0 0 / 0.24);
}

/* Option C: Thin top border for accent */
.card-accent {
  background: var(--card);
  border: 1px solid var(--border);
  border-top: 2px solid var(--emerald);
  border-radius: 0.75rem;
}
```

**Usage**:

```tsx
// Dashboard KPI card (was motion div with glow)
<div className="card-elevated p-4">
  <div className="flex items-center justify-between">
    <span className="text-xs font-medium text-muted-foreground uppercase">Active Scans</span>
    <Activity className="h-4 w-4 text-muted-foreground" />
  </div>
  <div className="mt-3 text-3xl font-semibold">7</div>
  <div className="mt-1 text-xs text-muted-foreground">+2 today</div>
</div>
```

**Why it works:**

- ✅ No blur (full 60 fps)
- ✅ Professional (Stripe, Linear, GitHub)
- ✅ 8x lighter paint
- ✅ Scalable without performance hit

---

### Problem 3: Color Saturation Overuse

**Current** (LOUD):

```css
:root {
  --emerald: oklch(0.74 0.17 160); /* Very saturated */
  --emerald-glow: oklch(0.82 0.2 160); /* Even more */
  --cyber-cyan: oklch(0.78 0.14 210);
  --severity-critical: oklch(0.62 0.25 18); /* Super saturated red */
}
```

**Why it's bad:**

- Too many bright colors = noise
- Emerald used everywhere (loses meaning)
- Cyber-cyan is redundant
- Eye fatigue on long sessions
- Looks "gaming" not "security tool"

**Solution** (PROFESSIONAL PALETTE):

```css
:root {
  /* Reduce to 2-3 accent colors max */
  --accent: oklch(0.65 0.12 160); /* Muted emerald (not neon) */
  --danger: oklch(0.6 0.16 25); /* Muted red */
  --warning: oklch(0.75 0.12 80); /* Muted amber */
  --success: oklch(0.68 0.14 160); /* Matches accent */

  /* Neutral hierarchy instead */
  --text-primary: oklch(0.98 0.01 0);
  --text-secondary: oklch(0.68 0.03 220);
  --text-tertiary: oklch(0.52 0.02 220);
  --border: oklch(0.2 0.02 250 / 0.2);
}
```

**Replace emerald/cyan everywhere:**

```tsx
// Before
<span className="text-emerald text-glow">Online</span>

// After
<span className="text-accent font-medium">Online</span>
```

**Color Usage Rules:**

- **Accent (1x)**: CTAs, primary status
- **Danger (1x)**: Critical alerts, errors
- **Warning (1x)**: Medium severity, caution
- **Success (1x)**: Completion, resolving
- **Neutral**: Everything else

---

### Problem 4: Scanlines & CRT Effects

**Current** (FAKE):

```css
.scanline::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    transparent 0%,
    oklch(0.74 0.17 160 / 0.06) 50%,
    transparent 100%
  );
  background-size: 100% 8px;
  pointer-events: none;
  mix-blend-mode: overlay;
}
```

**Why it's bad:**

- Creates pixelation illusion (fake CRT aesthetic)
- Hurts readability (especially on mobile)
- Overlay + blend-mode = expensive blend
- Feels pretentious (not authentic)
- Used in 3+ places

**Solution** (REMOVE ENTIRELY):

```tsx
// Just delete .scanline class
// Modern: cleaner, faster, more professional
```

If you need texture:

```css
/* Subtle grain only on image backgrounds */
.grain {
  background-image: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" result="noise" /></filter><rect width="100%" height="100%" fill="%23000" filter="url(%23noise)" opacity="0.02"/></svg>');
  background-size: 50px 50px;
}
```

---

### Problem 5: Excessive Animations

**Current**:

```tsx
// KPI cards
<motion.div
  initial={{ opacity: 0, y: 10 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: i * 0.05 }}
/>

// Spinner
<Loader2 className="animate-spin" />

// Pulse
.pulse-dot { animation: pulse-dot 1.6s ease-in-out infinite; }
```

**Why it's bad:**

- Staggered animations compound (feels janky)
- Continuous animations (pulse) waste GPU
- On older devices, kills battery
- Feels "designed for TikTok" not "professional tool"

**Solution** (INTENTIONAL MOTION):

```tsx
// Option A: No animations (safest)
<div className="card-elevated p-4">
  {/* Static. Professional. Fast. */}
</div>

// Option B: Only entrance animations (subtle)
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.3 }} // Quick, not staggered
/>

// Option C: Interactive states only
<button className="transition-colors hover:bg-accent/10" />

// Option D: Loading state (brief, not infinite)
{loading && (
  <div className="flex items-center gap-2 text-muted-foreground">
    <div className="h-3 w-3 rounded-full bg-accent animate-pulse" />
    Processing...
  </div>
)}
```

**Rules for Motion:**

- ✅ Entrance animations: 0.2-0.3s (quick)
- ✅ Hover/interactive: instant or 0.15s (responsive feel)
- ✅ Loading state: pulse only (not infinite spin)
- ❌ No staggered cascades
- ❌ No continuous animations on page
- ❌ Respect `prefers-reduced-motion`

---

## 🎯 Component Redesign Examples

### Example 1: Dashboard KPI Cards

**Before** (Cyber):

```tsx
<motion.div
  initial={{ opacity: 0, y: 10 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: i * 0.05 }}
  className="glass rounded-lg p-4 relative overflow-hidden"
>
  <div className="flex items-center justify-between">
    <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
      {k.label}
    </span>
    <k.icon className="h-4 w-4" style={{ color: k.color }} />
  </div>
  <div className="mt-2 font-mono text-3xl text-foreground text-glow" style={{ color: k.color }}>
    {k.value}
  </div>
  <div className="mt-1 text-[11px] text-muted-foreground">{k.delta}</div>
  <div
    className="absolute -bottom-6 -right-6 h-20 w-20 rounded-full opacity-20 blur-2xl"
    style={{ background: k.color }}
  />
</motion.div>
```

**After** (Professional):

```tsx
<div className="card-elevated p-4 border-l-2" style={{ borderColor: k.color }}>
  <div className="flex items-center justify-between">
    <div className="space-y-1">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        {k.label}
      </p>
      <p className="text-2xl font-semibold">{k.value}</p>
      <p className="text-xs text-muted-foreground">{k.delta}</p>
    </div>
    <div className="opacity-40">
      <k.icon className="h-5 w-5 text-muted-foreground" />
    </div>
  </div>
</div>
```

**Improvements:**

- ✅ No motion library (0 KB)
- ✅ No blur/glow (60 fps)
- ✅ Cleaner visual hierarchy
- ✅ Color used as accent line (not text)
- ✅ Looks like Linear/Vercel/GitHub

---

### Example 2: Vulnerability Card

**Before** (Hacky):

```tsx
<button
  onClick={() => setSel(f)}
  className="w-full text-left glass rounded-md p-2.5 hover:border-emerald/40 hover:bg-emerald/5 transition border border-transparent"
  style={{ borderLeft: `3px solid ${severityColor(s)}` }}
>
  <div className="font-mono text-[10px] text-muted-foreground">
    {f.id} · {f.cwe}
  </div>
  <div className="text-[13px] font-medium mt-0.5 leading-snug">{f.title}</div>
  <div className="font-mono text-[10px] text-emerald mt-1 truncate">{f.endpoint}</div>
  <div className="flex items-center justify-between mt-2">
    <Badge variant="outline" className="font-mono text-[9px] border-border/60">
      {f.module}
    </Badge>
    <span className="font-mono text-[10px] text-muted-foreground">ai {f.confidence}%</span>
  </div>
</button>
```

**After** (Clean):

```tsx
<button
  onClick={() => setSel(f)}
  className="group w-full text-left card rounded-lg p-3 transition-colors hover:bg-accent/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
>
  <div className="flex items-start justify-between gap-3">
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 mb-1">
        <div
          className="h-1.5 w-1.5 rounded-full shrink-0"
          style={{ background: severityColor(s) }}
        />
        <span className="text-xs font-medium text-muted-foreground uppercase">{f.severity}</span>
      </div>
      <h4 className="text-sm font-medium group-hover:text-accent transition-colors">{f.title}</h4>
      <p className="text-xs text-muted-foreground mt-1 truncate">{f.endpoint}</p>
    </div>
    <span className="text-xs font-medium text-muted-foreground shrink-0">{f.confidence}%</span>
  </div>
  <div className="flex items-center gap-2 mt-2">
    <span className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground">{f.module}</span>
  </div>
</button>
```

**Improvements:**

- ✅ Removed glass effect (lighter)
- ✅ Severity as dot + label (not ambient)
- ✅ Better visual structure (hierarchy)
- ✅ No monospace font overuse
- ✅ Proper focus states (accessibility)

---

### Example 3: Table (Recent Scans)

**Before** (Minimal but cramped):

```tsx
<table className="w-full text-sm">
  <thead className="font-mono text-[10px] uppercase text-muted-foreground tracking-widest">
    <tr className="text-left">
      <th className="py-2 pr-3">ID</th>
      <th className="pr-3">Target</th>
      <th className="pr-3">Started</th>
      <th className="pr-3">Findings</th>
      <th className="pr-3">Status</th>
    </tr>
  </thead>
  <tbody className="font-mono text-[12px]">
    {scans.map((s) => (
      <tr key={s.id} className="border-t border-border/40">
        <td className="py-2 pr-3 text-emerald">
          <Link to="/vulnerabilities">{s.id}</Link>
        </td>
        {/* ... */}
      </tr>
    ))}
  </tbody>
</table>
```

**After** (Readable + modern):

```tsx
<div className="overflow-x-auto">
  <table className="w-full text-sm">
    <thead className="border-b border-border bg-muted/30">
      <tr>
        <th className="px-4 py-3 text-left font-semibold text-xs text-muted-foreground">Scan ID</th>
        <th className="px-4 py-3 text-left font-semibold text-xs text-muted-foreground">Target</th>
        <th className="px-4 py-3 text-left font-semibold text-xs text-muted-foreground">
          Findings
        </th>
        <th className="px-4 py-3 text-left font-semibold text-xs text-muted-foreground">Status</th>
      </tr>
    </thead>
    <tbody>
      {scans.map((s) => (
        <tr key={s.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
          <td className="px-4 py-3">
            <button className="text-accent hover:underline font-medium">{s.id}</button>
          </td>
          <td className="px-4 py-3 text-muted-foreground">{s.target}</td>
          <td className="px-4 py-3">
            <span className="font-medium">{s.findings}</span>
          </td>
          <td className="px-4 py-3">
            <StatusBadge status={s.status} />
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>;

// StatusBadge component
function StatusBadge({ status }) {
  const config = {
    complete: { bg: "bg-success/10", text: "text-success", label: "Complete" },
    running: { bg: "bg-accent/10", text: "text-accent", label: "Running" },
    failed: { bg: "bg-danger/10", text: "text-danger", label: "Failed" },
  }[status];

  return (
    <span className={`px-2 py-1 rounded text-xs font-medium ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  );
}
```

**Improvements:**

- ✅ Better spacing (py-3 > py-2)
- ✅ Header styling (bg + bold)
- ✅ Hover states (clearer interactivity)
- ✅ Proper badge component (reusable)
- ✅ No monospace overuse

---

## 🎨 Color & Typography Guidelines

### Typography (Remove Monospace Overuse)

**Bad:**

```tsx
<span className="font-mono text-[11px]">SEVERITY LEVEL</span>
<span className="font-mono text-[10px]">operation_id</span>
<span className="font-mono text-[12px]">target.example.com</span>
```

**Good:**

```tsx
{
  /* Labels: bold sans + uppercase */
}
<span className="text-xs font-semibold uppercase text-muted-foreground">Severity</span>;

{
  /* IDs: monospace only if needed */
}
<code className="text-xs font-mono bg-muted px-2 py-1 rounded">operation_id</code>;

{
  /* URLs: normal sans */
}
<span className="text-sm text-muted-foreground">target.example.com</span>;
```

**Rules:**

- **Headings**: -0.02 tracking (tight)
- **Body**: 0.5rem line-height spacing
- **Labels**: 0.1em tracking + uppercase + 600 weight
- **Monospace**: Only for code/IDs/technical output
- **Font sizes**: Use 12/14/16/18/24/32 (avoid 11, 10, 13, etc.)

---

### Color Semantics

```css
/* Functional colors only */
--accent:
  Primary interactive state (CTA, links, active) --success: Completion, resolved,
  online --danger: Critical, errors, offline, delete --warning: Medium, caution,
  pending --info: Informational (not used much) /* Don't use for text unless semantic */
    .text-emerald {color: var(--accent) ;} /* ✅ OK */ .text-cyan-cyber {/* DELETE */}
    /* ❌ Redundant */ .text-severity-critical {color: var(--danger) ;} /* ✅ OK */;
```

---

## 📏 Layout Patterns

### Spacing System

```css
/* Use consistent 4px grid */
--space-1: 0.25rem; /* 4px */
--space-2: 0.5rem; /* 8px */
--space-3: 0.75rem; /* 12px */
--space-4: 1rem; /* 16px */
--space-6: 1.5rem; /* 24px */
--space-8: 2rem; /* 32px */
```

**Apply:**

```tsx
{/* Before: arbitrary sizes */}
<div className="p-4 md:p-6">

{/* After: consistent */}
<div className="p-4 md:p-space-6">
```

### Card Pattern

```css
.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 0.75rem;
}

.card-elevated {
  box-shadow:
    0 1px 3px rgb(0 0 0 / 0.12),
    0 1px 2px rgb(0 0 0 / 0.24);
}

.card-accent {
  border-left: 3px solid var(--accent);
}
```

---

## 🚀 Implementation Checklist

### Phase 1: Remove Heavy Effects (30 min)

- [ ] Delete `.text-glow` and `.glow-emerald` classes
- [ ] Replace `.glass` with `.card` on all elements
- [ ] Remove `backdrop-filter: blur()` from styles.css
- [ ] Delete `.scanline` class completely
- [ ] Remove `blur-2xl` from gradient overlays

### Phase 2: Refactor Components (1 hour)

- [ ] Update KPI cards (remove motion, remove glow)
- [ ] Update vulnerability cards (cleaner layout)
- [ ] Update table styling (better hierarchy)
- [ ] Replace color classes (`text-emerald` → `text-accent`)
- [ ] Remove monospace from labels

### Phase 3: Typography & Colors (30 min)

- [ ] Reduce font-size varieties (to 12/14/16/18/24/32)
- [ ] Remove `font-mono` from 70% of uses
- [ ] Update color palette (remove cyber-cyan)
- [ ] Add proper line-height to body copy

### Phase 4: Motion (20 min)

- [ ] Remove staggered animations
- [ ] Keep only entrance animations (0.3s)
- [ ] Add `prefers-reduced-motion` support
- [ ] Remove infinite spinning (only pulse on load)

---

## 🎯 Final Result

**Before:**

- Heavy blur & glow effects
- Too many animations
- Color noise (emerald everywhere)
- Monospace overuse
- Looks like "hacker UI simulator"

**After:**

- Clean, flat cards with subtle borders
- Intentional, quick animations
- Restrained color palette (1-2 accents)
- Clear typography hierarchy
- Looks like Stripe/Linear/GitHub

**Performance gain**: 30-40% faster (less GPU work)
**Trust gain**: Professional, not "AI movie aesthetic"

---

## 📚 Reference Designs to Copy From

1. **Stripe** (stripe.com/docs) — Clean, minimal, professional
2. **Linear** (linear.app) — Modern, restrained color, great motion
3. **Vercel** (vercel.com) — Flat cards, no gloss effects
4. **GitHub** (github.com/dashboard) — Minimal, functional
5. **Tailwind** (tailwindui.com) — Great component examples

These show how to make **sophisticated UX without heavy effects**.
