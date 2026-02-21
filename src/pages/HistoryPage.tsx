import { useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, AlertTriangle, XCircle, Search, Clock, Shield, TrendingUp, Info, BarChart3, Trash2 } from "lucide-react";
import type { ScanRecord } from "./ScanPage";

const SCANS_KEY = "pulseguard_scans";

function getScans(): ScanRecord[] {
  try { return JSON.parse(localStorage.getItem(SCANS_KEY) || "[]"); }
  catch { return []; }
}

const categoryConfig = {
  SAFE: { icon: CheckCircle, color: "bg-safe text-safe-foreground", textColor: "text-safe", label: "Safe", desc: "No threats detected" },
  SUSPICIOUS: { icon: AlertTriangle, color: "bg-suspicious text-suspicious-foreground", textColor: "text-suspicious", label: "Suspicious", desc: "Risk indicators found" },
  DANGEROUS: { icon: XCircle, color: "bg-dangerous text-dangerous-foreground", textColor: "text-dangerous", label: "Dangerous", desc: "Known threat pattern" },
};

type FilterType = "ALL" | "SAFE" | "SUSPICIOUS" | "DANGEROUS";

const HistoryPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "risk">("date");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const allScans = useMemo(() => {
    if (!user) return [];
    return getScans().filter((s) => s.userId === user.id);
  }, [user]);

  const filtered = useMemo(() => {
    let result = allScans;
    if (filter !== "ALL") result = result.filter((s) => s.safetyCategory === filter);
    if (search) result = result.filter((s) => s.input.toLowerCase().includes(search.toLowerCase()));
    if (sortBy === "risk") {
      const order = { DANGEROUS: 0, SUSPICIOUS: 1, SAFE: 2 };
      result = [...result].sort((a, b) => order[a.safetyCategory] - order[b.safetyCategory]);
    }
    return result;
  }, [allScans, filter, search, sortBy]);

  const counts = useMemo(() => ({
    total: allScans.length,
    safe: allScans.filter((s) => s.safetyCategory === "SAFE").length,
    suspicious: allScans.filter((s) => s.safetyCategory === "SUSPICIOUS").length,
    dangerous: allScans.filter((s) => s.safetyCategory === "DANGEROUS").length,
  }), [allScans]);

  const selected = selectedId ? allScans.find((s) => s.id === selectedId) : null;

  // Weekly / monthly breakdown
  const thisWeekScans = allScans.filter((s) => s.createdAt > Date.now() - 7 * 24 * 60 * 60 * 1000).length;
  const safeRate = counts.total > 0 ? Math.round((counts.safe / counts.total) * 100) : 0;

  return (
    <div className="container mx-auto px-4 py-8 animate-in fade-in duration-300">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Scan History</h1>
        <p className="text-muted-foreground">Review all your past scans, filter by risk level, and track your safety trends.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        {[
          { label: "Total Scans", value: counts.total, icon: Shield, color: "bg-primary/10 text-primary" },
          { label: "Safe", value: counts.safe, icon: CheckCircle, color: "bg-safe/10 text-safe" },
          { label: "Suspicious", value: counts.suspicious, icon: AlertTriangle, color: "bg-suspicious/10 text-suspicious" },
          { label: "Dangerous", value: counts.dangerous, icon: XCircle, color: "bg-dangerous/10 text-dangerous" },
          { label: "This Week", value: thisWeekScans, icon: TrendingUp, color: "bg-accent text-accent-foreground" },
        ].map((s, i) => (
          <Card key={i}>
            <CardContent className="pt-4 pb-4 flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${s.color}`}>
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Safety rate */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              <span className="font-semibold">Overall Safety Rate</span>
            </div>
            <span className="text-2xl font-bold text-primary">{safeRate}%</span>
          </div>
          <div className="h-3 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-safe to-primary transition-all" style={{ width: `${safeRate}%` }} />
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {safeRate >= 80
              ? "Great! Most of your scanned content is safe. Keep scanning to stay protected."
              : safeRate >= 50
                ? "You've encountered some risky content. Stay vigilant and continue scanning."
                : counts.total === 0
                  ? "No scans yet. Start scanning to build your safety profile."
                  : "A significant portion of your scanned content has risk. Be extra careful online."
            }
          </p>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search scans..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as FilterType)}>
          <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All ({counts.total})</SelectItem>
            <SelectItem value="SAFE">Safe ({counts.safe})</SelectItem>
            <SelectItem value="SUSPICIOUS">Suspicious ({counts.suspicious})</SelectItem>
            <SelectItem value="DANGEROUS">Dangerous ({counts.dangerous})</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={(v) => setSortBy(v as "date" | "risk")}>
          <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="date">By Date</SelectItem>
            <SelectItem value="risk">By Risk</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* List + Detail */}
      <div className="grid gap-6 md:grid-cols-5">
        <div className="md:col-span-3 space-y-2 max-h-[700px] overflow-y-auto pr-1">
          {filtered.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <Shield className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <h3 className="font-semibold mb-2">No scans found</h3>
              <p className="text-sm mb-4">
                {counts.total === 0
                  ? "You haven't scanned anything yet. Head to the scanner to get started!"
                  : "No scans match your current filters. Try adjusting your search or filter."
                }
              </p>
              {counts.total === 0 && (
                <Button onClick={() => navigate("/scanner")} className="gap-2">
                  <Search className="h-4 w-4" /> Go to Scanner
                </Button>
              )}
            </div>
          )}
          {filtered.map((scan) => {
            const cfg = categoryConfig[scan.safetyCategory];
            return (
              <button
                key={scan.id}
                onClick={() => setSelectedId(scan.id)}
                className={`w-full text-left rounded-lg border p-4 transition-colors hover:bg-accent/50 ${
                  selectedId === scan.id ? "border-primary bg-accent/50" : "border-border"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <cfg.icon className={`h-4 w-4 ${cfg.textColor}`} />
                    <Badge className={cfg.color} variant="secondary">{cfg.label}</Badge>
                    <Badge variant="outline" className="text-xs">{scan.type}</Badge>
                  </div>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(scan.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm truncate font-mono text-muted-foreground">{scan.input}</p>
              </button>
            );
          })}
        </div>

        <div className="md:col-span-2">
          {selected ? (() => {
            const cfg = categoryConfig[selected.safetyCategory];
            return (
              <Card className="sticky top-20">
                <CardHeader>
                  <CardTitle className="text-lg">Scan Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="flex items-center gap-2">
                    <cfg.icon className={`h-7 w-7 ${cfg.textColor}`} />
                    <div>
                      <Badge className={cfg.color}>{cfg.label}</Badge>
                      <p className="text-xs text-muted-foreground mt-1">{cfg.desc}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1">SCANNED CONTENT</p>
                    <p className="text-sm font-mono break-all bg-muted/50 p-3 rounded-lg">{selected.input}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">TYPE</p>
                      <p className="capitalize">{selected.type}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">DATE</p>
                      <p>{new Date(selected.createdAt).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">SCAN ID</p>
                      <p className="font-mono text-xs">{selected.id.slice(0, 8)}...</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">RISK LEVEL</p>
                      <p>{selected.safetyCategory}</p>
                    </div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                      <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <p className="text-xs text-muted-foreground">
                        {selected.safetyCategory === "SAFE" && "No immediate threats detected. This content appears safe, but always verify sources you don't recognize."}
                        {selected.safetyCategory === "SUSPICIOUS" && "Risk indicators were found. Do not share personal information or click embedded links without verifying the source."}
                        {selected.safetyCategory === "DANGEROUS" && "This content matches known threat patterns. Do not interact with it. If you've already clicked links or shared info, change your passwords immediately."}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })() : (
            <div className="flex flex-col h-64 items-center justify-center text-muted-foreground text-sm p-8 border border-dashed rounded-lg">
              <Search className="h-8 w-8 mb-3 opacity-20" />
              <p className="font-medium">Select a scan</p>
              <p className="text-xs mt-1">Click on any scan to view its details</p>
            </div>
          )}
        </div>
      </div>

      {/* Tips section */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Info className="h-5 w-5 text-primary" /> Understanding Your History
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>Your scan history helps you track patterns in the content you encounter online. Here are some tips:</p>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="flex items-start gap-2 bg-muted/50 rounded-lg p-3">
              <CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" />
              <span>Review dangerous scans to learn common scam patterns and avoid them in the future.</span>
            </div>
            <div className="flex items-start gap-2 bg-muted/50 rounded-lg p-3">
              <CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" />
              <span>A high safety rate means you're good at identifying safe content — keep it up!</span>
            </div>
            <div className="flex items-start gap-2 bg-muted/50 rounded-lg p-3">
              <CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" />
              <span>Use the filter and search to quickly find specific scans when you need to reference them.</span>
            </div>
            <div className="flex items-start gap-2 bg-muted/50 rounded-lg p-3">
              <CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" />
              <span>All data is stored locally in your browser. Clear your browser data to remove scan history.</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default HistoryPage;
