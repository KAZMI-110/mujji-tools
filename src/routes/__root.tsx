import { Outlet, Link, createRootRoute, HeadContent, Scripts, useRouterState } from "@tanstack/react-router";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/deep-eye/app-sidebar";
import { AiStatusBar } from "@/components/deep-eye/ai-status-bar";
import { Toaster } from "@/components/ui/sonner";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="card-elevated rounded-xl p-10 text-center max-w-md">
        <h1 className="font-mono text-6xl text-emerald">404</h1>
        <p className="mt-3 text-muted-foreground">signal lost · target not in scope</p>
        <Link to="/dashboard" className="mt-6 inline-block text-sm text-emerald hover:underline">
          ← return to dashboard
        </Link>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "AI Assisted Web Vulnerability Scanner" },
      {
        name: "description",
        content:
          "AI Assisted Web Vulnerability Scanner — an AI-driven vulnerability scanner with 45+ attack modules, OSINT recon, and real-time SOC dashboard.",
      },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../lib/query-client";
import { useEffect, useRef } from "react";
import { toast } from "sonner";

function RootComponent() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const isLanding = path === "/";

  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("button") && !target.closest("a")) {
        if (dismissTimer.current) clearTimeout(dismissTimer.current);
        dismissTimer.current = setTimeout(() => toast.dismiss(), 150);
      }
    };
    window.addEventListener("click", handleGlobalClick, { passive: true });
    return () => {
      window.removeEventListener("click", handleGlobalClick);
      if (dismissTimer.current) clearTimeout(dismissTimer.current);
    };
  }, []);

  // Landing page renders full-screen without sidebar
  if (isLanding) {
    return (
      <QueryClientProvider client={queryClient}>
        <Outlet />
        <Toaster />
      </QueryClientProvider>
    );
  }

  return (
    <SidebarProvider>
      <QueryClientProvider client={queryClient}>
        <div className="min-h-screen flex w-full">
          <AppSidebar />
          <div className="flex-1 flex flex-col min-w-0">
            <header className="sticky top-0 z-30 h-14 flex items-center gap-3 px-3 md:px-5 border-b border-border/60 bg-background/80 backdrop-blur-sm">
              <SidebarTrigger className="text-muted-foreground hover:text-emerald" />
              <div className="hidden md:flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                <span className="text-emerald">●</span> SOC // operator:{" "}
                <span className="text-foreground">root@ai-vuln-scanner</span>
              </div>
              <div className="ml-auto">
                <AiStatusBar />
              </div>
            </header>
            <main className="flex-1 p-4 md:p-6">
              <Outlet />
            </main>
          </div>
        </div>
        <Toaster />
      </QueryClientProvider>
    </SidebarProvider>
  );
}
