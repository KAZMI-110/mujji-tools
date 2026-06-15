import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export interface LogLine {
  id: string;
  ts: string;
  level: "INFO" | "TEST" | "HIT" | "WARN" | "OK";
  msg: string;
}

export function useRealScan(active: boolean = false) {
  const [lines, setLines] = useState<LogLine[]>([]);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("idle");
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!active) return;

    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;

    function connect() {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const host =
        window.location.hostname === "localhost" ? "localhost:8000" : window.location.host;
      ws = new WebSocket(`${protocol}//${host}/ws/scan-status`);

      ws.onopen = () => {
        console.log("AI-WEB_VULN_SCAN Engine Link: [OK]");
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.status) {
            const time = new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            });
            let level: LogLine["level"] = "INFO";

            const lowerStatus = data.status.toLowerCase();
            if (lowerStatus.includes("finding") || lowerStatus.includes("vulnerability"))
              level = "HIT";
            else if (lowerStatus.includes("complete") || lowerStatus.includes("success"))
              level = "OK";
            else if (lowerStatus.includes("error") || lowerStatus.includes("fail")) level = "WARN";
            else if (lowerStatus.includes("test") || lowerStatus.includes("checking"))
              level = "TEST";

            const logLine: LogLine = {
              id: Math.random().toString(36).substring(7),
              ts: time,
              level,
              msg: data.status,
            };
            setLines((prev) => [...prev.slice(-49), logLine]);
          }

          if (data.progress !== undefined) {
            setProgress(data.progress);
            if (data.progress === 100) {
              setStatus("complete");
              // Invalidate all related queries to force a real data refresh
              queryClient.invalidateQueries({ queryKey: ["stats"] });
              queryClient.invalidateQueries({ queryKey: ["recent-scans"] });
              queryClient.invalidateQueries({ queryKey: ["findings"] });
              queryClient.invalidateQueries({ queryKey: ["severity-dist"] });
              queryClient.invalidateQueries({ queryKey: ["module-freq"] });
              queryClient.invalidateQueries({ queryKey: ["trend"] });
              toast.success("Scan operation finalized", {
                description: `Target: ${data.target || "N/A"}`,
              });
            } else {
              setStatus("running");
            }
          }
        } catch (e) {
          console.error("Failed to parse socket message", e);
        }
      };

      ws.onclose = () => {
        console.warn("Engine Link: [CLOSED]");
        reconnectTimer = setTimeout(connect, 3000);
      };

      ws.onerror = (err) => {
        console.error("Engine Link: [ERROR]", err);
      };
    }

    connect();

    return () => {
      if (ws) ws.close();
      clearTimeout(reconnectTimer);
    };
  }, [active, queryClient]);

  return { lines, progress, status };
}
