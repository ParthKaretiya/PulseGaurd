import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, Search, Clock, CheckCircle, AlertTriangle, XCircle, Shield, Award, TrendingUp, Target, BookOpen, Globe, Zap, BarChart3 } from "lucide-react";
import type { ScanRecord } from "./ScanPage";

function getScans(): ScanRecord[] {
  try { return JSON.parse(localStorage.getItem("pulseguard_scans") || "[]"); }
  catch { return []; }
}

const ProfilePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const stats = useMemo(() => {
    if (!user) return { total: 0, safe: 0, suspicious: 0, dangerous: 0, recentScans: [] as ScanRecord[] };
    const scans = getScans().filter((s) => s.userId === user.id);
    return {
      total: scans.length,
      safe: scans.filter((s) => s.safetyCategory === "SAFE").length,
      suspicious: scans.filter((s) => s.safetyCategory === "SUSPICIOUS").length,
      dangerous: scans.filter((s) => s.safetyCategory === "DANGEROUS").length,
      recentScans: scans.slice(0, 5),
    };
  }, [user]);

  if (!user) return null;

  const safetyScore = stats.total > 0 ? Math.round((stats.safe / stats.total) * 100) : 100;

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 animate-in fade-in duration-300">
      {/* Profile header */}
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 border-4 border-primary/20">
          <User className="h-12 w-12 text-primary" />
        </div>
        <h1 className="text-3xl font-bold">{user.name}</h1>
        <p className="text-muted-foreground">{user.email}</p>
        <Badge variant="secondary" className="mt-2">Normal User</Badge>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Scans", value: stats.total, icon: Search, color: "bg-primary/10 text-primary" },
          { label: "Safe", value: stats.safe, icon: CheckCircle, color: "bg-safe/10 text-safe" },
          { label: "Suspicious", value: stats.suspicious, icon: AlertTriangle, color: "bg-suspicious/10 text-suspicious" },
          { label: "Dangerous", value: stats.dangerous, icon: XCircle, color: "bg-dangerous/10 text-dangerous" },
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

      {/* Safety Score */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Shield className="h-5 w-5 text-primary" /> Your Safety Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-primary/20 bg-primary/5">
              <span className="text-2xl font-black text-primary">{safetyScore}%</span>
            </div>
            <div>
              <p className="font-semibold text-lg">
                {safetyScore >= 80 ? "Great job!" : safetyScore >= 50 ? "Be more careful" : "Stay alert!"}
              </p>
              <p className="text-sm text-muted-foreground">
                {safetyScore >= 80
                  ? "Most of your scanned content is safe. Keep being vigilant!"
                  : "Some of your scanned content has risk. Review your history for details."
                }
              </p>
            </div>
          </div>
          <div className="h-3 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-safe to-primary transition-all" style={{ width: `${safetyScore}%` }} />
          </div>
        </CardContent>
      </Card>

      {/* Recent activity */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className="h-5 w-5 text-primary" /> Recent Scans
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stats.recentScans.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Search className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p>No scans yet. Start scanning to see your activity here!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {stats.recentScans.map((scan) => (
                <div key={scan.id} className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                  <div className="flex items-center gap-2 min-w-0">
                    {scan.safetyCategory === "SAFE" && <CheckCircle className="h-4 w-4 text-safe shrink-0" />}
                    {scan.safetyCategory === "SUSPICIOUS" && <AlertTriangle className="h-4 w-4 text-suspicious shrink-0" />}
                    {scan.safetyCategory === "DANGEROUS" && <XCircle className="h-4 w-4 text-dangerous shrink-0" />}
                    <span className="text-sm font-mono truncate">{scan.input}</span>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">{new Date(scan.createdAt).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Safety achievements */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Award className="h-5 w-5 text-suspicious" /> Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { name: "First Scan", desc: "Complete your first scan", unlocked: stats.total >= 1 },
              { name: "Safety Starter", desc: "Complete 5 scans", unlocked: stats.total >= 5 },
              { name: "Vigilant User", desc: "Complete 10 scans", unlocked: stats.total >= 10 },
              { name: "Threat Spotter", desc: "Detect a dangerous link", unlocked: stats.dangerous >= 1 },
              { name: "Safety Expert", desc: "Complete 25 scans", unlocked: stats.total >= 25 },
              { name: "Guardian", desc: "Complete 50 scans", unlocked: stats.total >= 50 },
            ].map((a, i) => (
              <div key={i} className={`rounded-xl border p-3 text-center ${a.unlocked ? "bg-accent/50 border-primary/20" : "opacity-40"}`}>
                <Award className={`h-6 w-6 mx-auto mb-1 ${a.unlocked ? "text-primary" : "text-muted-foreground"}`} />
                <p className="font-semibold text-xs">{a.name}</p>
                <p className="text-xs text-muted-foreground">{a.desc}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tips */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <BookOpen className="h-5 w-5 text-primary" /> Safety Tips for You
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          {[
            "Scan any link before clicking when you receive it from an unknown source.",
            "Check for HTTPS and verify the domain name matches the company you expect.",
            "Be wary of emails that create urgency — scammers want you to act without thinking.",
            "Use unique, strong passwords for every online account.",
            "Keep your software and browser up to date to protect against known vulnerabilities.",
            "If an offer seems too good to be true, it almost certainly is.",
          ].map((tip, i) => (
            <div key={i} className="flex items-start gap-2 bg-muted/50 rounded-lg p-3">
              <Zap className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <span>{tip}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 justify-center">
        <Button onClick={() => navigate("/scanner")} className="gap-2">
          <Search className="h-4 w-4" /> Open Scanner
        </Button>
        <Button variant="outline" onClick={() => navigate("/history")} className="gap-2">
          <Clock className="h-4 w-4" /> View History
        </Button>
        <Button variant="outline" onClick={() => navigate("/family")} className="gap-2">
          <Globe className="h-4 w-4" /> Family
        </Button>
      </div>
    </div>
  );
};

export default ProfilePage;
