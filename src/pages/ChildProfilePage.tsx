import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Smile, Shield, Search, Star, Award, Trophy, Target, Zap, Heart, BookOpen, CheckCircle, AlertTriangle, XCircle, Clock, Flame } from "lucide-react";
import type { ScanRecord } from "./ScanPage";

function getScans(): ScanRecord[] {
  try { return JSON.parse(localStorage.getItem("pulseguard_scans") || "[]"); }
  catch { return []; }
}

const ChildProfilePage = () => {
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

  const badges = [
    { name: "First Scan!", desc: "You did your first safety scan!", icon: Star, earned: stats.total >= 1 },
    { name: "Safety Explorer", desc: "Scanned 5 things", icon: Search, earned: stats.total >= 5 },
    { name: "Quick Learner", desc: "Scanned 10 things", icon: Zap, earned: stats.total >= 10 },
    { name: "Safety Champion", desc: "Scanned 25 things", icon: Trophy, earned: stats.total >= 25 },
    { name: "Eagle Eye", desc: "Found something dangerous", icon: Target, earned: stats.dangerous >= 1 },
    { name: "Shield Master", desc: "Scanned 50 things", icon: Shield, earned: stats.total >= 50 },
    { name: "Super Star", desc: "100 total scans!", icon: Award, earned: stats.total >= 100 },
    { name: "Safety Hero", desc: "Keep your safe rate above 80%", icon: Heart, earned: stats.total > 0 && (stats.safe / stats.total) >= 0.8 },
  ];

  const earnedCount = badges.filter((b) => b.earned).length;
  const safetyLevel = stats.total === 0 ? "Beginner" : earnedCount >= 6 ? "Safety Hero 🦸" : earnedCount >= 4 ? "Safety Expert 🌟" : earnedCount >= 2 ? "Safety Learner 📚" : "Safety Starter 🌱";

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      {/* Profile header */}
      <div className="text-center mb-10">
        <div className="mx-auto mb-4 flex h-28 w-28 items-center justify-center rounded-full bg-primary/10 border-4 border-primary/20">
          <Smile className="h-16 w-16 text-primary" />
        </div>
        <h1 className="text-3xl font-black">{user.name}'s Profile</h1>
        <p className="text-muted-foreground mt-1">{user.email}</p>
        <Badge className="mt-2 bg-primary/10 text-primary">{safetyLevel}</Badge>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <Search className="h-5 w-5 mx-auto mb-1 text-primary" />
            <p className="text-2xl font-black">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total Scans</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <CheckCircle className="h-5 w-5 mx-auto mb-1 text-safe" />
            <p className="text-2xl font-black text-safe">{stats.safe}</p>
            <p className="text-xs text-muted-foreground">Safe ✅</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <AlertTriangle className="h-5 w-5 mx-auto mb-1 text-suspicious" />
            <p className="text-2xl font-black text-suspicious">{stats.suspicious}</p>
            <p className="text-xs text-muted-foreground">Be Careful ⚠️</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <XCircle className="h-5 w-5 mx-auto mb-1 text-dangerous" />
            <p className="text-2xl font-black text-dangerous">{stats.dangerous}</p>
            <p className="text-xs text-muted-foreground">Not Safe 🚫</p>
          </CardContent>
        </Card>
      </div>

      {/* Safety score */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" /> My Safety Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-primary/20 bg-primary/5">
              <span className="text-2xl font-black text-primary">
                {stats.total > 0 ? Math.round((stats.safe / stats.total) * 100) : 100}%
              </span>
            </div>
            <div>
              <p className="font-bold text-lg">
                {stats.total === 0 ? "Ready to start!" : stats.safe / stats.total >= 0.8 ? "Awesome job! 🎉" : "Keep learning! 💪"}
              </p>
              <p className="text-sm text-muted-foreground">
                {stats.total === 0
                  ? "Scan something to see your safety score!"
                  : `You've scanned ${stats.total} things and ${stats.safe} were safe!`
                }
              </p>
            </div>
          </div>
          <div className="h-4 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-safe to-primary transition-all"
              style={{ width: `${stats.total > 0 ? (stats.safe / stats.total) * 100 : 100}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Badges */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Award className="h-5 w-5 text-suspicious" /> My Badges ({earnedCount}/{badges.length}) 🏆
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {badges.map((badge, i) => (
              <div key={i} className={`rounded-xl border p-4 text-center transition-all ${badge.earned ? "bg-accent/50 border-primary/20" : "opacity-30 grayscale"}`}>
                <badge.icon className={`h-8 w-8 mx-auto mb-2 ${badge.earned ? "text-primary" : "text-muted-foreground"}`} />
                <p className="font-bold text-xs">{badge.name}</p>
                <p className="text-[10px] text-muted-foreground mt-1">{badge.desc}</p>
                {badge.earned ? (
                  <Badge className="mt-2 bg-safe/10 text-safe text-[10px]">Earned ⭐</Badge>
                ) : (
                  <Badge variant="outline" className="mt-2 text-[10px]">Locked 🔒</Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent scans */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" /> My Recent Checks
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stats.recentScans.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Search className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p>No scans yet! Go scan something to see it here.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {stats.recentScans.map((scan) => (
                <div key={scan.id} className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span>{scan.safetyCategory === "SAFE" ? "✅" : scan.safetyCategory === "SUSPICIOUS" ? "⚠️" : "🚫"}</span>
                    <span className="text-sm font-mono truncate">{scan.input}</span>
                  </div>
                  <Badge variant="outline" className="text-xs shrink-0">
                    {scan.safetyCategory === "SAFE" ? "Looks Safe" : scan.safetyCategory === "SUSPICIOUS" ? "Be Careful" : "Not Safe"}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Safety tips personalized */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" /> Safety Tips Just For You
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { emoji: "🔑", tip: "Your password is like the key to your house — never give it to anyone!" },
            { emoji: "🎣", tip: "Scammers try to 'fish' for your information. That's why it's called 'phishing'!" },
            { emoji: "🎁", tip: "Free stuff online usually isn't free. If it seems too good to be true, it probably is!" },
            { emoji: "🗣️", tip: "Always tell a parent if something online makes you feel weird or uncomfortable." },
            { emoji: "📱", tip: "Only download apps from official stores like the App Store or Google Play." },
            { emoji: "🤔", tip: "If someone online asks personal questions, it's OK to say no and tell a parent!" },
            { emoji: "🔍", tip: "PulseGuard is always here to help you check if something is safe!" },
            { emoji: "👥", tip: "Not everyone online is who they say they are. Be careful about trusting strangers." },
          ].map((tip, i) => (
            <div key={i} className="flex items-start gap-3 bg-muted/50 rounded-lg p-3">
              <span className="text-lg">{tip.emoji}</span>
              <p className="text-sm text-muted-foreground">{tip.tip}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Fun facts */}
      <Card className="mb-8 border-primary/20 bg-accent/30">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" /> Cool Internet Safety Facts 🧠
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div className="bg-background rounded-lg p-3">💡 Did you know? The first computer virus was created in 1986 and spread through floppy disks!</div>
          <div className="bg-background rounded-lg p-3">💡 The word "spam" for junk email comes from a Monty Python comedy sketch about a restaurant that serves SPAM with everything!</div>
          <div className="bg-background rounded-lg p-3">💡 Over 3.4 billion phishing emails are sent worldwide every single day. That's why scanning is so important!</div>
          <div className="bg-background rounded-lg p-3">💡 The strongest passwords are long and random — try using a sentence like "MyDogAte3PurpleTacos!" instead of simple words.</div>
          <div className="bg-background rounded-lg p-3">💡 The word "firewall" originally meant a wall designed to stop fire from spreading — in computers, it stops bad stuff from getting in!</div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col items-center gap-3">
        <Button size="lg" onClick={() => navigate("/scanner")} className="gap-2 w-full max-w-sm glow-primary">
          <Search className="h-5 w-5" /> Scan Something Now 🔍
        </Button>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => navigate("/child-dashboard")} className="gap-2">
            <Smile className="h-4 w-4" /> My Dashboard
          </Button>
          <Button variant="outline" onClick={() => navigate("/history")} className="gap-2">
            <Clock className="h-4 w-4" /> Full History
          </Button>
          <Button variant="outline" onClick={() => navigate("/family")} className="gap-2">
            <Heart className="h-4 w-4" /> Family
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChildProfilePage;
