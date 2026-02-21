import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Users, AlertTriangle, Search, Clock, Bell, TrendingUp, CheckCircle, XCircle, Eye, BookOpen, Lightbulb, BarChart3, Globe, Heart, ArrowRight, Brain } from "lucide-react";
import { getUnsafeCount } from "@/lib/riskTracker";

const mockChildren = [
  { name: "Emma", id: "mock-emma", lastSeen: "2 hours ago", risk: "Low" as const, scans: 18, safeScans: 16 },
  { name: "Jake", id: "mock-jake",  lastSeen: "30 minutes ago", risk: "Medium" as const, scans: 12, safeScans: 8 },
];

const mockAlerts = [
  { text: "Jake scanned a suspicious link from an unknown sender", time: "30 min ago", level: "danger" as const },
  { text: "Emma completed 5 safe scans today — great progress!", time: "2 hours ago", level: "info" as const },
  { text: "New phishing pattern detected: Fake school login pages", time: "1 day ago", level: "warning" as const },
  { text: "Jake received a text with 'free gift' language — flagged as dangerous", time: "1 day ago", level: "danger" as const },
  { text: "Weekly report: Your family's safety score improved by 8%", time: "3 days ago", level: "info" as const },
  { text: "Emma asked about a popup ad — scanned and confirmed safe", time: "4 days ago", level: "info" as const },
];

const alertColors = {
  danger: "text-dangerous",
  warning: "text-suspicious",
  info: "text-muted-foreground",
};

const ParentPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl animate-in fade-in duration-300">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Parent Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user?.name}. Monitor your family's online safety.</p>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Family Scans", value: "30", icon: Search, color: "bg-primary/10 text-primary" },
          { label: "Safe", value: "24", icon: CheckCircle, color: "bg-safe/10 text-safe" },
          { label: "Suspicious", value: "3", icon: AlertTriangle, color: "bg-suspicious/10 text-suspicious" },
          { label: "Dangerous", value: "3", icon: XCircle, color: "bg-dangerous/10 text-dangerous" },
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

      <div className="grid gap-6 md:grid-cols-2 mb-8">
        {/* Family Risk Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart3 className="h-5 w-5 text-primary" /> Family Risk Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground text-sm">Overall Safety Score</span>
              <Badge className="bg-safe text-safe-foreground">82/100</Badge>
            </div>
            <div className="h-3 rounded-full bg-muted overflow-hidden">
              <div className="h-full w-[82%] rounded-full bg-gradient-to-r from-safe to-primary" />
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Total Family Scans</span><span className="font-bold">30</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Dangerous Detected</span><span className="font-bold text-dangerous">3</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Scans This Week</span><span className="font-bold">12</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Trend</span><span className="font-bold text-safe flex items-center gap-1"><TrendingUp className="h-3 w-3" /> Improving</span></div>
            </div>
          </CardContent>
        </Card>

        {/* Children */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5 text-primary" /> Children
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {mockChildren.map((child, i) => (
              <div key={i} className="rounded-xl border border-border p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
                      {child.name[0]}
                    </div>
                    <div>
                      <p className="font-semibold">{child.name}</p>
                      <p className="text-xs text-muted-foreground">Last seen: {child.lastSeen}</p>
                    </div>
                  </div>
                  <Badge variant={child.risk === "Low" ? "secondary" : "destructive"}>
                    {child.risk} Risk
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-muted/50 rounded-lg p-2 text-center">
                    <p className="font-bold text-lg">{child.scans}</p>
                    <p className="text-muted-foreground">Total Scans</p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-2 text-center">
                    <p className="font-bold text-lg text-safe">{Math.round(child.safeScans / child.scans * 100)}%</p>
                    <p className="text-muted-foreground">Safe Rate</p>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Bell className="h-5 w-5 text-primary" /> Recent Alerts
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {mockAlerts.map((alert, i) => (
            <div key={i} className="flex items-start gap-3 rounded-lg bg-muted/50 p-3">
              <AlertTriangle className={`h-4 w-4 mt-0.5 shrink-0 ${alertColors[alert.level]}`} />
              <div className="flex-1">
                <p className="text-sm">{alert.text}</p>
                <p className="text-xs text-muted-foreground mt-1">{alert.time}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Weekly report */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="h-5 w-5 text-primary" /> Weekly Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3 mb-4">
            <div className="bg-muted/50 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-foreground">12</p>
              <p className="text-xs text-muted-foreground">Scans This Week</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-safe">+8%</p>
              <p className="text-xs text-muted-foreground">Safety Improvement</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-foreground">2</p>
              <p className="text-xs text-muted-foreground">Threats Blocked</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Great week! Your family scanned 12 links and messages. Emma is showing great improvement in identifying suspicious content. Jake encountered 2 dangerous links but caught them by scanning first. Keep up the great work!
          </p>
        </CardContent>
      </Card>

      {/* Quick tips */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Lightbulb className="h-5 w-5 text-suspicious" /> Parent Tips for This Week
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div className="flex gap-2 items-start"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Ask your children about any interesting or confusing things they saw online this week.</div>
          <div className="flex gap-2 items-start"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Review Jake's scan history together — his recent suspicious scan could be a great learning moment.</div>
          <div className="flex gap-2 items-start"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Consider having a "family scan session" where everyone shares something they checked this week.</div>
          <div className="flex gap-2 items-start"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Praise Emma for her consistent scanning habit — positive reinforcement builds lasting safety awareness.</div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => navigate("/scanner")} className="gap-2">
          <Search className="h-4 w-4" /> Scan Something
        </Button>
        <Button variant="outline" onClick={() => navigate("/history")} className="gap-2">
          <Clock className="h-4 w-4" /> View History
        </Button>
        <Button variant="outline" onClick={() => navigate("/family")} className="gap-2">
          <BookOpen className="h-4 w-4" /> Family Hub
        </Button>
      </div>
    </div>
  );
};

export default ParentPage;
