import { useState, useRef, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Search, Link as LinkIcon, MessageSquare, Shield, AlertTriangle, XCircle, CheckCircle,
  Info, Zap, Lock, ShieldAlert, ExternalLink, Image as ImageIcon, Upload, X,
  Brain, AlertCircle
} from "lucide-react";
import { analyzeText, analyzeImage, type GrokResult } from "@/lib/grokAnalyze";
import { recordUnsafeScan, getUnsafeCount, shouldAlertParent, markParentAlerted } from "@/lib/riskTracker";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ScanRecord {
  id: string;
  userId: string;
  input: string;
  type: "link" | "text" | "image";
  safetyCategory: "SAFE" | "UNSAFE";
  score: number;
  reason: string;
  threats: string[];
  model: string;
  createdAt: number;
}

const SCANS_KEY = "pulseguard_scans";

function getScans(): ScanRecord[] {
  try { return JSON.parse(localStorage.getItem(SCANS_KEY) || "[]"); }
  catch { return []; }
}
function saveScans(scans: ScanRecord[]) {
  localStorage.setItem(SCANS_KEY, JSON.stringify(scans));
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const SAFE_THRESHOLD = 70;

function toCategory(score: number): "SAFE" | "UNSAFE" {
  return score >= SAFE_THRESHOLD ? "SAFE" : "UNSAFE";
}

// ─── Component ───────────────────────────────────────────────────────────────

type TabType = "link" | "text" | "image";

const ScanPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>("link");
  const [linkInput, setLinkInput] = useState("");
  const [textInput, setTextInput] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [result, setResult] = useState<ScanRecord | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showParentAlert, setShowParentAlert] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Image handling ────────────────────────────────────────────────────────

  const handleImageDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  }, []);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Scan handler ──────────────────────────────────────────────────────────

  const handleScan = async () => {
    if (!user) return;
    setIsScanning(true);
    setError(null);
    setResult(null);

    try {
      let grokResult: GrokResult;
      let inputLabel = "";
      const type: "link" | "text" | "image" = activeTab;

      if (activeTab === "link") {
        if (!linkInput.trim()) { setIsScanning(false); return; }
        inputLabel = linkInput.trim();
        grokResult = await analyzeText(inputLabel);
      } else if (activeTab === "text") {
        if (!textInput.trim()) { setIsScanning(false); return; }
        inputLabel = textInput.trim();
        grokResult = await analyzeText(inputLabel);
      } else {
        if (!imageFile) { setIsScanning(false); return; }
        inputLabel = imageFile.name;
        grokResult = await analyzeImage(imageFile);
      }

      const category = grokResult.status === "safe" ? "SAFE" : "UNSAFE";

      const record: ScanRecord = {
        id: crypto.randomUUID?.() ?? Math.random().toString(36).slice(2),
        userId: user.id,
        input: inputLabel,
        type,
        safetyCategory: category,
        score: grokResult.score,
        reason: grokResult.reason,
        threats: grokResult.threats,
        model: grokResult.model,
        createdAt: Date.now(),
      };

      // Save to history
      const scans = getScans();
      scans.unshift(record);
      saveScans(scans);
      setResult(record);

      // Risk tracking for unsafe results
      if (category === "UNSAFE") {
        const newCount = recordUnsafeScan(user.id);
        if (shouldAlertParent(user.id)) {
          setShowParentAlert(true);
          markParentAlerted(user.id);
        }
        console.info(`[RiskTracker] User ${user.id} — ${newCount} unsafe scans today`);
      }

      // Clear inputs on success
      if (activeTab === "link") setLinkInput("");
      if (activeTab === "text") setTextInput("");
      if (activeTab === "image") clearImage();

    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(`AI analysis failed: ${msg}`);
    } finally {
      setIsScanning(false);
    }
  };

  // ── Result helpers ────────────────────────────────────────────────────────

  const isSafe = result?.safetyCategory === "SAFE";
  const isValidUrl = (s: string) => {
    try { new URL(s.startsWith("http") ? s : `https://${s}`); return true; }
    catch { return false; }
  };
  const openLink = () => {
    if (!result) return;
    const url = result.input.startsWith("http") ? result.input : `https://${result.input}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  // ── Input validity ────────────────────────────────────────────────────────

  const canScan = (
    !isScanning && (
      (activeTab === "link" && linkInput.trim()) ||
      (activeTab === "text" && textInput.trim()) ||
      (activeTab === "image" && !!imageFile)
    )
  );

  const unsafeCountToday = user ? getUnsafeCount(user.id) : 0;

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl animate-in fade-in duration-300">

      {/* Parent alert banner */}
      {showParentAlert && (
        <div className="mb-6 rounded-xl border-2 border-dangerous bg-dangerous/10 p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-dangerous shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-dangerous">⚠️ Parent Alert — Risk Threshold Exceeded</p>
            <p className="text-sm text-muted-foreground mt-1">
              You've encountered <strong>{unsafeCountToday} unsafe links</strong> today.
              Your parent/guardian has been notified. Please be extra careful and stop clicking unknown links.
            </p>
          </div>
          <button onClick={() => setShowParentAlert(false)} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 mb-3 rounded-full bg-primary/10 px-4 py-1.5">
          <Brain className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-primary">
            {import.meta.env.VITE_OPENROUTER_API_KEY?.trim() ? "Powered by OpenRouter AI" : "Demo mode — unlimited free scans"}
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold mb-3">AI Safety Scanner</h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          {import.meta.env.VITE_OPENROUTER_API_KEY?.trim()
            ? "AI analysis via OpenRouter. Paste a link, message, or upload an image — get an instant verdict with a clear explanation."
            : "Built-in safety engine for demos. Paste a link, message, or upload an image — get an instant verdict. No API key required."}
        </p>
      </div>

      {/* Tab selector */}
      <div className="flex rounded-xl border border-border p-1 bg-muted/30 mb-6">
        {([
          { key: "link" as TabType, icon: LinkIcon, label: "Scan Link" },
          { key: "text" as TabType, icon: MessageSquare, label: "Scan Text" },
          { key: "image" as TabType, icon: ImageIcon, label: "Scan Image" },
        ]).map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            onClick={() => { setActiveTab(key); setResult(null); setError(null); }}
            className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium transition-all ${
              activeTab === key
                ? "bg-background shadow text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Input card */}
      <Card className="border-border/50 mb-6">
        <CardContent className="pt-6 space-y-4">

          {/* Link tab */}
          {activeTab === "link" && (
            <>
              <div>
                <label className="text-sm font-medium mb-2 block">URL or Link</label>
                <Input
                  placeholder="https://suspicious-site.com or any URL"
                  value={linkInput}
                  onChange={(e) => setLinkInput(e.target.value)}
                  className="font-mono text-sm"
                  onKeyDown={(e) => e.key === "Enter" && canScan && handleScan()}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                AI will check for phishing, malware, brand impersonation, fake domains, and more.
              </p>
            </>
          )}

          {/* Text tab */}
          {activeTab === "text" && (
            <>
              <div>
                <label className="text-sm font-medium mb-2 block">Message or Email Text</label>
                <Textarea
                  placeholder="Paste suspicious message, email, SMS, or social media post here…"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  rows={4}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                AI will detect scam patterns, social engineering, urgency tactics, and more.
              </p>
            </>
          )}

          {/* Image tab */}
          {activeTab === "image" && (
            <>
              <div>
                <label className="text-sm font-medium mb-2 block">Upload Image</label>
                {imagePreview ? (
                  <div className="relative rounded-xl overflow-hidden border border-border">
                    <img src={imagePreview} alt="To scan" className="max-h-64 w-full object-contain bg-muted/50" />
                    <button
                      onClick={clearImage}
                      className="absolute top-2 right-2 rounded-full bg-background/80 p-1 hover:bg-background shadow"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <div className="absolute bottom-2 left-2 rounded-lg bg-background/80 px-2 py-1 text-xs font-mono">
                      {imageFile?.name}
                    </div>
                  </div>
                ) : (
                  <div
                    onDrop={handleImageDrop}
                    onDragOver={(e) => e.preventDefault()}
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer rounded-xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-all p-12 text-center"
                  >
                    <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                    <p className="font-medium text-sm">Drop an image here or click to browse</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Supports screenshots of scam messages, suspicious QR codes, fake offers, etc.
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageSelect}
                    />
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Grok Vision AI analyzes the image content for scams, phishing, QR codes, and fake promotions.
              </p>
            </>
          )}

          {/* Error display */}
          {error && (
            <div className="rounded-lg bg-dangerous/10 border border-dangerous/30 p-3 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-dangerous shrink-0 mt-0.5" />
              <p className="text-sm text-dangerous">{error}</p>
            </div>
          )}

          {/* Scan button */}
          <Button
            className="w-full gap-2 h-11 text-base"
            disabled={!canScan}
            onClick={handleScan}
          >
            {isScanning ? (
              <>
                <Brain className="h-5 w-5 animate-pulse" />
                AI is analyzing…
              </>
            ) : (
              <>
                <Search className="h-5 w-5" />
                Analyze with AI
              </>
            )}
          </Button>

          {isScanning && (
            <div className="text-center text-xs text-muted-foreground animate-pulse">
              Sending to AI for real-time analysis…
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Result ─────────────────────────────────────────────────────────── */}
      {result && (
        <Card className={`border-2 mb-8 animate-in fade-in duration-500 ${
          isSafe ? "border-safe glow-safe" : "border-dangerous glow-dangerous"
        }`}>
          <CardContent className="pt-8 pb-8">
            <div className="flex flex-col items-center text-center gap-5">

              {/* Icon */}
              <div className={`flex h-20 w-20 items-center justify-center rounded-full ${
                isSafe ? "bg-safe text-safe-foreground" : "bg-dangerous text-dangerous-foreground"
              }`}>
                {isSafe
                  ? <CheckCircle className="h-10 w-10" />
                  : <XCircle className="h-10 w-10" />
                }
              </div>

              {/* Verdict & Score */}
              <div>
                <Badge className={`text-base px-4 py-1 ${
                  isSafe ? "bg-safe text-safe-foreground" : "bg-dangerous text-dangerous-foreground"
                }`}>
                  {isSafe ? "✅ SAFE" : "🚨 UNSAFE — Do NOT Open!"}
                </Badge>
                <h3 className="mt-3 text-2xl font-bold">Risk Score: {result.score}/100</h3>
              </div>

              {/* Score bar */}
              <div className="w-full max-w-md">
                <div className="h-4 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isSafe ? "bg-safe" : "bg-dangerous"
                    }`}
                    style={{ width: `${result.score}%` }}
                  />
                </div>
                <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                  <span>0 – Extremely Dangerous</span>
                  <span>100 – Completely Safe</span>
                </div>
              </div>

              {/* Grok's explanation */}
              <div className={`w-full rounded-xl p-4 text-left ${
                isSafe ? "bg-safe/10 border border-safe/30" : "bg-dangerous/10 border border-dangerous/30"
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <Brain className="h-4 w-4 text-primary" />
                  <span className="font-semibold text-sm">AI Analysis</span>
                  <Badge variant="outline" className="text-xs ml-auto">{result.model}</Badge>
                </div>
                <p className="text-sm leading-relaxed">{result.reason}</p>
              </div>

              {/* Threats list */}
              {result.threats.length > 0 && (
                <div className="w-full text-left space-y-2">
                  <h4 className="font-semibold flex items-center gap-2 text-dangerous">
                    <AlertTriangle className="h-4 w-4" />
                    {result.threats.length} Threat{result.threats.length !== 1 ? "s" : ""} Identified
                  </h4>
                  {result.threats.map((threat, i) => (
                    <div key={i} className="flex items-start gap-2 bg-dangerous/10 rounded-lg p-3 text-sm">
                      <XCircle className="h-4 w-4 text-dangerous shrink-0 mt-0.5" />
                      <span>{threat}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Action buttons */}
              <div className="flex flex-wrap gap-3 justify-center w-full">
                {isSafe && result.type === "link" && isValidUrl(result.input) && (
                  <Button
                    className="gap-2 bg-safe hover:bg-safe/90 text-safe-foreground"
                    onClick={openLink}
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open Link (Safe)
                  </Button>
                )}
                {!isSafe && (
                  <div className="w-full rounded-xl bg-dangerous/10 border border-dangerous/30 p-4 text-left">
                    <h4 className="font-semibold flex items-center gap-2 mb-2 text-dangerous">
                      <ShieldAlert className="h-4 w-4" />
                      What to do
                    </h4>
                    <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                      <li>Do <strong>NOT</strong> click the link or open this content</li>
                      <li>Do <strong>NOT</strong> enter passwords or personal information</li>
                      <li>Block and report the sender if it came via message</li>
                      <li>If you already clicked it — change your passwords immediately</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Meta */}
              <div className="w-full rounded-lg bg-muted/50 p-4 text-left text-xs font-mono">
                <p className="text-muted-foreground break-all">
                  <span className="text-foreground font-semibold">Scanned:</span> {result.input}
                </p>
                <div className="flex flex-wrap gap-4 mt-2 text-muted-foreground">
                  <span><span className="text-foreground font-semibold">Type:</span> {result.type}</span>
                  <span><span className="text-foreground font-semibold">Time:</span> {new Date(result.createdAt).toLocaleString()}</span>
                  {user && (
                    <span><span className="text-foreground font-semibold">Unsafe today:</span> {getUnsafeCount(user.id)}/15</span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Risk counter card */}
      {user && unsafeCountToday > 0 && (
        <Card className={`mb-6 border ${unsafeCountToday >= 15 ? "border-dangerous" : unsafeCountToday >= 10 ? "border-suspicious" : "border-border"}`}>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className={`h-5 w-5 ${unsafeCountToday >= 15 ? "text-dangerous" : "text-suspicious"}`} />
                <span className="font-medium text-sm">Today's Unsafe Scan Count</span>
              </div>
              <Badge variant={unsafeCountToday >= 15 ? "destructive" : "secondary"}>
                {unsafeCountToday} / 15
              </Badge>
            </div>
            <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${unsafeCountToday >= 15 ? "bg-dangerous" : "bg-suspicious"}`}
                style={{ width: `${Math.min(100, (unsafeCountToday / 15) * 100)}%` }}
              />
            </div>
            {unsafeCountToday >= 10 && (
              <p className="text-xs text-muted-foreground mt-1">
                {unsafeCountToday >= 15
                  ? "⚠️ Threshold exceeded — parent has been notified. Please be more careful."
                  : `⚠️ ${15 - unsafeCountToday} more unsafe scans will trigger a parent alert.`}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* What Grok checks */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Brain className="h-5 w-5 text-primary" /> What AI Analyzes
          </CardTitle>
          <CardDescription>Real AI analysis — not just keyword matching</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              { icon: LinkIcon, title: "URLs & Links", desc: "Domain reputation, phishing patterns, brand impersonation, suspicious redirects" },
              { icon: MessageSquare, title: "Text & Messages", desc: "Scam language, social engineering, urgency tactics, fake prizes, payment fraud" },
              { icon: ImageIcon, title: "Images & Screenshots", desc: "Scam screenshots, fake QR codes, misleading offers, phishing login pages" },
              { icon: Shield, title: "AI Context Understanding", desc: "AI understands context and nuance — not just keyword lists" },
              { icon: AlertTriangle, title: "Emerging Threats", desc: "New scam patterns, AI-generated phishing, novel attack vectors" },
              { icon: Lock, title: "Child Safety", desc: "Age-appropriate content concerns, grooming patterns, unsafe invitations" },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3 bg-muted/50 rounded-lg p-3">
                <item.icon className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Privacy notice */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold mb-1">Privacy Notice</h3>
              <p className="text-sm text-muted-foreground">
                {import.meta.env.VITE_OPENROUTER_API_KEY?.trim()
                  ? "Content is sent to OpenRouter for AI analysis. Do not scan content that contains highly personal or sensitive information. Scan history is stored locally in your browser and never shared with third parties by PulseGuard."
                  : "Demo mode: analysis runs entirely in your browser. No content is sent to any external server. Scan history is stored locally and never shared."}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ScanPage;
