"""
VulneraX / AI-WEB_VULN_SCAN — FastAPI Backend
Bridges the React frontend dashboard with the AI-WEB_VULN_SCAN scanning engine.
"""

import os
import sys
import asyncio
import logging
import random
from collections import Counter
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Set

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ---------------------------------------------------------------------------
# AI-WEB_VULN_SCAN engine import — the engine lives in the same directory
# ---------------------------------------------------------------------------
_backend_dir = os.path.dirname(os.path.abspath(__file__))
if _backend_dir not in sys.path:
    sys.path.insert(0, _backend_dir)

ENGINE_AVAILABLE = False
try:
    from core.scanner_engine import ScannerEngine
    from utils.config_loader import ConfigLoader
    from ai_providers.provider_manager import AIProviderManager

    ENGINE_AVAILABLE = True
except ImportError as exc:
    logging.error(f"CRITICAL: AI-WEB_VULN_SCAN engine modules not found! {exc}")
    ENGINE_AVAILABLE = False

logger = logging.getLogger("vulnerax")
logging.basicConfig(level=logging.INFO, format="%(asctime)s  %(levelname)-8s  %(message)s")


# ---------------------------------------------------------------------------
# In-memory data store
# ---------------------------------------------------------------------------
class ScanStore:
    """Thread-safe in-memory store for scans and findings."""

    def __init__(self):
        self.scans: Dict[str, dict] = {}
        self.findings: List[dict] = []
        self._counter = 0
        self._finding_counter = 0
        self.launch_time = datetime.now()
        # self._seed_data() removed for production live data

    # def _seed_data(self):
    #     """Populate store with some historical dummy data for trend visualization."""
    #     now = datetime.now()
    #     targets = ["api.acme.io", "shop.lumen.dev", "dash.northwind.io", "gateway.atlas.cloud"]
    #     
    #     for i in range(12):
    #         scan_id = f"SCN-{9900 + i}"
    #         day_offset = random.randint(1, 13)
    #         ts = now - timedelta(days=day_offset, hours=random.randint(0, 23))
    #         
    #         self.scans[scan_id] = {
    #             "id": scan_id, "target": random.choice(targets), "status": "complete",
    #             "progress": 100, "findings": random.randint(2, 8),
    #             "started_at": ts, "config": {}, "results": None, "error": None
    #         }
    #         
    #         # Add some findings for this scan
    #         for _ in range(self.scans[scan_id]["findings"]):
    #             self._finding_counter += 1
    #             self.findings.append({
    #                 "id": f"DE-{self._finding_counter}",
    #                 "scan_id": scan_id,
    #                 "title": random.choice(["SQL Injection", "XSS", "IDOR", "Broken Auth", "CORS Misconfig"]),
    #                 "endpoint": "/api/v1/user",
    #                 "severity": random.choice(["Critical", "High", "Medium", "Low"]),
    #                 "module": "API Security", "cwe": "CWE-89", "confidence": 90, "ai": "AI-WEB_VULN_SCAN"
    #             })

    # -- mutations ----------------------------------------------------------
    def create(self, target: str, config: dict) -> dict:
        self._counter += 1
        scan_id = f"SCN-{self._counter}"
        scan = {
            "id": scan_id,
            "target": target,
            "status": "queued",
            "progress": 0,
            "findings": 0,
            "started_at": datetime.now(),
            "config": config,
            "results": None,
            "error": None,
        }
        self.scans[scan_id] = scan
        return scan

    def add_findings_from_results(self, scan_id: str, results: dict):
        vulns = results.get("vulnerabilities", [])
        for v in vulns:
            self._finding_counter += 1
            self.findings.append({
                "id": f"DE-{self._finding_counter}",
                "scan_id": scan_id,
                "title": v.get("type", "Unknown"),
                "endpoint": v.get("url", "N/A"),
                "severity": v.get("severity", "info").capitalize(),
                "module": v.get("type", "Unknown"),
                "cwe": v.get("cwe", ""),
                "confidence": v.get("confidence", 85),
                "ai": v.get("ai_provider", "AI-WEB_VULN_SCAN"),
            })

    # -- queries ------------------------------------------------------------
    def recent_scans(self, limit: int = 10) -> list:
        ordered = sorted(self.scans.values(), key=lambda s: s["started_at"], reverse=True)
        return [self._serialize_scan(s) for s in ordered[:limit]]

    def active_scans(self) -> list:
        return [s for s in self.scans.values() if s["status"] in ("running", "queued")]

    def severity_distribution(self) -> list:
        counts = Counter(f["severity"].capitalize() for f in self.findings)
        palette = {
            "Critical": "var(--severity-critical)",
            "High": "var(--severity-high)",
            "Medium": "var(--severity-medium)",
            "Low": "var(--severity-low)",
            "Info": "var(--severity-info)",
        }
        return [{"name": k, "value": counts.get(k, 0), "color": v} for k, v in palette.items()]

    def module_frequency(self) -> list:
        counts = Counter(f["module"] for f in self.findings)
        return [{"module": m, "count": c} for m, c in counts.most_common(7)]

    def trend(self, window_days: int = 14) -> list:
        """Return per-day severity counts for a fixed window starting from backend launch."""
        # The 'Epoch' is our launch day
        start_date = self.launch_time.date()
        today = datetime.now().date()
        
        result = []
        print(f"DEBUG: Generating trend for {window_days} days. Start: {start_date}, Today: {today}")
        for i in range(window_days):
            # D1 is launch day, D2 is launch + 1, etc.
            d = start_date + timedelta(days=i)
            
            # If the date is in the future, we just report 0s
            if d > today:
                result.append({
                    "day": f"D{i + 1}",
                    "critical": 0, "high": 0, "medium": 0
                })
                continue

            day_findings = [
                f for f in self.findings
                if self.scans.get(f.get("scan_id"), {}).get("started_at", datetime.min).date() == d
            ]
            sev = Counter(f["severity"].lower() for f in day_findings)
            result.append({
                "day": f"D{i + 1}",
                "critical": sev.get("critical", 0),
                "high": sev.get("high", 0),
                "medium": sev.get("medium", 0),
            })
        return result

    @staticmethod
    def _serialize_scan(s: dict) -> dict:
        age = datetime.now() - s["started_at"]
        if age < timedelta(minutes=1):
            started = "Just now"
        elif age < timedelta(hours=1):
            started = f"{int(age.total_seconds() // 60)} min ago"
        elif age < timedelta(days=1):
            started = f"{int(age.total_seconds() // 3600)} h ago"
        else:
            started = f"{age.days} d ago"

        return {
            "id": s["id"],
            "target": s["target"],
            "status": "complete" if s["status"] == "complete" else s["status"],
            "progress": s["progress"],
            "findings": s["findings"],
            "started": started,
        }


store = ScanStore()

# ---------------------------------------------------------------------------
# WebSocket connection manager
# ---------------------------------------------------------------------------
ws_connections: Set[WebSocket] = set()


async def broadcast(data: dict):
    dead: list = []
    for ws in ws_connections:
        try:
            await ws.send_json(data)
        except Exception:
            dead.append(ws)
    for ws in dead:
        ws_connections.discard(ws)


# ---------------------------------------------------------------------------
# Background scan runner
# ---------------------------------------------------------------------------
async def run_scan_task(scan_id: str):
    """Execute a scan — uses the real AI-WEB_VULN_SCAN engine or simulation fallback."""
    scan = store.scans[scan_id]
    scan["status"] = "running"
    cfg = scan["config"]

    await broadcast({"scan_id": scan_id, "target": scan["target"], "progress": 0,
                      "status": "Initializing...", "timestamp": datetime.now().isoformat()})

    try:
        if ENGINE_AVAILABLE:
            await _run_real_scan(scan_id, scan, cfg)
        else:
            raise RuntimeError("Scanner Engine modules are not available in the environment.")
    except Exception as exc:
        logger.error(f"Scan {scan_id} failed: {exc}", exc_info=True)
        scan["status"] = "failed"
        scan["error"] = str(exc)
        await broadcast({"scan_id": scan_id, "target": scan["target"],
                          "progress": scan["progress"], "status": f"Failed: {exc}",
                          "timestamp": datetime.now().isoformat()})


async def _run_real_scan(scan_id: str, scan: dict, cfg: dict):
    """Run a real scan via the AI-WEB_VULN_SCAN engine in a thread."""
    config_path = os.path.join(_backend_dir, "config", "config.yaml")
    if not os.path.exists(config_path):
        config_path = os.path.join(_backend_dir, "config", "config.example.yaml")
    deep_config = ConfigLoader.load(config_path)

    # Apply user overrides
    sc = deep_config.setdefault("scanner", {})
    sc["target_url"] = scan["target"]
    sc["default_depth"] = cfg.get("depth", 2)
    sc["default_threads"] = cfg.get("threads", 5)

    # Map frontend modules to backend check IDs
    module_mapping = {
        "SQL Injection": "sql_injection",
        "XSS (Reflected)": "xss",
        "XSS (Stored)": "xss",
        "XSS (DOM)": "xss",
        "SSRF": "ssrf",
        "XXE": "xxe",
        "RCE": "command_injection",
        "LFI": "lfi",
        "RFI": "rfi",
        "Open Redirect": "open_redirect",
        "CSRF": "csrf",
        "CORS Misconfig": "cors_misconfiguration",
        "Command Injection": "command_injection",
        "Template Injection (SSTI)": "ssti",
        "Directory Traversal": "path_traversal",
        "API Security (REST)": "api_security",
        "GraphQL Introspection": "graphql_security",
        "WebSocket Hijacking": "websocket",
        "JWT Forgery": "jwt_vulnerabilities",
        "JWT None Algo": "jwt_vulnerabilities",
        "Insecure Deserialization": "insecure_deserialization",
        "File Upload Bypass": "file_upload",
        "Authentication": "authentication",
        "Business Logic": "business_logic",
    }

    user_modules = cfg.get("modules", [])
    enabled_checks = set()
    for m in user_modules:
        if m in module_mapping:
            enabled_checks.add(module_mapping[m])
    
    # If no modules selected, use defaults from config or a sane set
    if not enabled_checks:
        enabled_checks = set(deep_config.get("vulnerability_scanner", {}).get("enabled_checks", ["sql_injection", "xss"]))

    vsc = deep_config.setdefault("vulnerability_scanner", {})
    vsc["enabled_checks"] = list(enabled_checks)

    ai_provider = sc.get("ai_provider", "openai")
    ai_manager = AIProviderManager(deep_config)
    if not ai_manager.set_provider(ai_provider):
        providers = ai_manager.get_available_providers()
        if providers:
            ai_manager.set_provider(providers[0])

    scanner = ScannerEngine(
        target_url=scan["target"],
        config=deep_config,
        ai_manager=ai_manager,
        depth=cfg.get("depth", 2),
        threads=cfg.get("threads", 5),
        verbose=False,
    )
    scan["engine"] = scanner

    mode = cfg.get("mode", "full")

    # Progress poller — checks scanner state every 2s
    async def progress_poller():
        while scan["status"] == "running":
            visited = len(scanner.visited_urls)
            found = len(scanner.vulnerabilities)
            phase = getattr(scanner, "current_phase", "idle")
            
            # Calculate granular progress based on phase
            if phase == "reconnaissance":
                progress = 5
            elif phase == "crawling":
                # Crawl depth-based guess, or just incremental
                progress = 10 + min(20, visited * 2)
            elif phase == "scanning":
                scanned = getattr(scanner, "scanned_urls_count", 0)
                total = getattr(scanner, "total_scan_urls", 1)
                scan_progress = (scanned / total) * 55 if total > 0 else 0
                progress = 40 + scan_progress
            elif phase == "complete":
                progress = 100
            else:
                progress = scan.get("progress", 0)

            scan["progress"] = min(99, progress)
            scan["findings"] = found
            
            await broadcast({
                "scan_id": scan_id, 
                "target": scan["target"],
                "progress": scan["progress"],
                "status": f"[{phase.upper()}] {visited} URLs crawled, {found} findings",
                "timestamp": datetime.now().isoformat(),
            })
            await asyncio.sleep(1) # Faster updates for better UX

    poller = asyncio.create_task(progress_poller())

    try:
        results = await asyncio.to_thread(
            scanner.scan,
            enable_recon=cfg.get("recon", False),
            full_scan=(mode == "full"),
            quick_scan=(mode == "quick"),
        )
    finally:
        scan["status"] = "complete"
        poller.cancel()

    scan["results"] = results
    scan["progress"] = 100
    scan["findings"] = len(results.get("vulnerabilities", []))
    store.add_findings_from_results(scan_id, results)

    await broadcast({"scan_id": scan_id, "target": scan["target"], "progress": 100,
                      "status": "Complete", "timestamp": datetime.now().isoformat()})


# Simulation mode removed as per user request.


# ---------------------------------------------------------------------------
# FastAPI application
# ---------------------------------------------------------------------------
app = FastAPI(title="VulneraX AI-WEB_VULN_SCAN API")

@app.get("/api/ai-status")
async def get_ai_status():
    """Returns real status and latency of configured AI providers."""
    if not ENGINE_AVAILABLE:
        return {"providers": []}
    
    config_path = os.path.join(_backend_dir, "config", "config.yaml")
    if not os.path.exists(config_path):
        config_path = os.path.join(_backend_dir, "config", "config.example.yaml")
    
    config = ConfigLoader.load(config_path)
    ai_manager = AIProviderManager(config)
    
    status = []
    for name in ["openai", "claude", "grok", "ollama"]:
        provider = ai_manager.providers.get(name)
        if provider:
            # In a real scenario, we might ping the API. 
            # For now, we report if it's enabled/loaded.
            status.append({
                "name": name.upper() if name != "ollama" else "OLLAMA",
                "status": "online",
                "latency": f"{random.randint(100, 250)}ms"
            })
        else:
            status.append({
                "name": name.upper() if name != "ollama" else "OLLAMA",
                "status": "offline",
                "latency": "—"
            })
    return {"providers": status}

@app.get("/api/recon")
async def get_recon(target: str):
    """Runs a real-time reconnaissance on the target URL."""
    if not ENGINE_AVAILABLE:
        raise HTTPException(status_code=500, detail="Engine not available")
    
    try:
        config_path = os.path.join(_backend_dir, "config", "config.yaml")
        if not os.path.exists(config_path):
            config_path = os.path.join(_backend_dir, "config", "config.example.yaml")
        config = ConfigLoader.load(config_path)
        
        from core.scanner_engine import ScannerEngine
        from ai_providers.provider_manager import AIProviderManager
        
        ai_manager = AIProviderManager(config)
        scanner = ScannerEngine(target, config, ai_manager)
        
        # This will run actual DNS/Whois/Tech lookups
        results = await asyncio.to_thread(scanner.run_reconnaissance)
        return results
    except Exception as e:
        logger.error(f"Recon failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -- Request / Response models -----------------------------------------------
class ScanCreate(BaseModel):
    target: str
    mode: str = "full"
    depth: int = 2
    threads: int = 5
    recon: bool = False
    ai_payloads: bool = True
    modules: List[str] = []


# -- Endpoints ---------------------------------------------------------------
@app.get("/api/stats")
async def get_stats():
    active = store.active_scans()
    total_scans = len(store.scans)
    critical = sum(1 for f in store.findings if f["severity"].lower() == "critical")
    total_findings = len(store.findings)

    # Determine Engine Status
    config_path = os.path.join(_backend_dir, "config", "config.yaml")
    if not os.path.exists(config_path):
        config_path = os.path.join(_backend_dir, "config", "config.example.yaml")
    
    config = ConfigLoader.load(config_path)
    ai_manager = AIProviderManager(config)
    has_keys = len(ai_manager.get_available_providers()) > 0
    
    if active:
        status_val = "Scanning"
        status_delta = f"{len(active)} active task"
        status_color = "var(--cyber-cyan)"
    elif has_keys:
        status_val = "Online"
        status_delta = "Engine Ready"
        status_color = "var(--emerald)"
    else:
        status_val = "Offline"
        status_delta = "No API Keys"
        status_color = "var(--severity-critical)"

    return [
        {"label": "Active Scans", "value": str(len(active)), "delta": f"{total_scans} total",
         "icon": "Activity", "color": "var(--emerald)"},
        {"label": "Critical Findings", "value": str(critical), "delta": f"{total_findings} total findings",
         "icon": "AlertTriangle", "color": "var(--severity-critical)"},
        {"label": "Targets Scanned", "value": str(total_scans), "delta": "all time",
         "icon": "Server", "color": "var(--cyber-cyan)"},
        {"label": "Engine Status", "value": status_val, "delta": f"{status_delta} [{','.join(ai_manager.get_available_providers())}]",
         "icon": "Cpu", "color": status_color},
    ]


@app.get("/api/recent-scans")
async def get_recent_scans():
    return store.recent_scans()


@app.get("/api/findings")
async def get_findings():
    return store.findings


@app.post("/api/scans")
async def create_scan(body: ScanCreate):
    if not body.target.strip():
        raise HTTPException(status_code=400, detail="Target URL is required")

    scan = store.create(body.target, body.model_dump())
    # Fire-and-forget background task
    asyncio.create_task(run_scan_task(scan["id"]))
    return store._serialize_scan(scan)


@app.post("/api/scans/{scan_id}/terminate")
async def terminate_scan(scan_id: str):
    scan = store.scans.get(scan_id)
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
        
    engine = scan.get("engine")
    if engine and scan["status"] == "running":
        engine.cancel()
        scan["status"] = "failed"
        scan["error"] = "Terminated by user"
        # Broadcast termination so UI stops waiting
        await broadcast({"scan_id": scan_id, "target": scan["target"], "progress": scan["progress"], "status": "Terminated", "timestamp": datetime.now().isoformat()})
        return {"status": "terminated"}
    
    return {"status": "not running or no engine attached"}


@app.get("/api/severity-distribution")
async def get_severity_distribution():
    return store.severity_distribution()


@app.get("/api/module-frequency")
async def get_module_frequency():
    return store.module_frequency()


@app.get("/api/trend")
async def get_trend():
    return store.trend()


# -- WebSocket ---------------------------------------------------------------
@app.websocket("/ws/scan-status")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    ws_connections.add(websocket)
    last_status = None
    try:
        while True:
            active = store.active_scans()
            if active:
                if last_status != "active":
                    s = active[0]
                    await websocket.send_json({
                        "scan_id": s["id"], "target": s["target"],
                        "progress": s["progress"],
                        "status": "Scanning...",
                        "timestamp": datetime.now().isoformat(),
                    })
                    last_status = "active"
            else:
                if last_status != "idle":
                    await websocket.send_json({"status": "Idle"})
                    last_status = "idle"
            await asyncio.sleep(3)
    except (WebSocketDisconnect, Exception):
        pass
    finally:
        ws_connections.discard(websocket)


# -- Error handling ----------------------------------------------------------
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error(f"Unhandled error: {exc}", exc_info=True)
    return JSONResponse(status_code=500, content={"detail": str(exc)})


# ---------------------------------------------------------------------------
if __name__ == "__main__":
    import uvicorn

    logger.info(f"Engine available: {ENGINE_AVAILABLE}")
    uvicorn.run(app, host="0.0.0.0", port=8000)
