import logoImg from "./logo.jpg";

export function DeepEyeLogo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="relative h-9 w-9 overflow-hidden rounded-lg border border-emerald/20 bg-background/50 shrink-0">
        <img
          src={logoImg}
          alt="Deep Eye Logo"
          className="h-full w-full object-cover scale-[1.05]"
        />
      </div>
      <div className="leading-none group-data-[collapsible=icon]:hidden">
        <div className="font-mono text-[15px] font-semibold tracking-tight text-emerald">
          DEEP·EYE
        </div>
        <div className="font-mono text-[10px] text-muted-foreground">v1.3.0 // soc</div>
      </div>
    </div>
  );
}
