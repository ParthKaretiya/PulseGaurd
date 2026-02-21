import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Search, Smile, Star, Award, Heart, BookOpen, CheckCircle, Flame, Trophy, Target, Zap } from "lucide-react";

const recentChecks = [
  { text: "coolmathgames.com", status: "Looks Safe" as const, time: "Today" },
  { text: "Free Robux generator link", status: "Not Safe" as const, time: "Today" },
  { text: "Wikipedia article about space", status: "Looks Safe" as const, time: "Yesterday" },
  { text: "Discord server invite from stranger", status: "Be Careful" as const, time: "Yesterday" },
  { text: "YouTube tutorial on coding", status: "Looks Safe" as const, time: "2 days ago" },
];

const statusConfig = {
  "Looks Safe": { color: "bg-safe/10 text-safe border-safe/20", emoji: "✅" },
  "Be Careful": { color: "bg-suspicious/10 text-suspicious border-suspicious/20", emoji: "⚠️" },
  "Not Safe": { color: "bg-dangerous/10 text-dangerous border-dangerous/20", emoji: "🚫" },
};

const badges = [
  { name: "First Scan!", desc: "Completed your first safety scan", icon: Star, earned: true },
  { name: "Safety Explorer", desc: "Scanned 5 links", icon: Search, earned: true },
  { name: "Quick Learner", desc: "Scanned 10 links", icon: Zap, earned: true },
  { name: "Safety Champion", desc: "Scanned 25 links", icon: Trophy, earned: false },
  { name: "Eagle Eye", desc: "Found your first dangerous link", icon: Target, earned: true },
  { name: "Shield Master", desc: "Complete 7-day scanning streak", icon: Shield, earned: false },
];

const safetyTips = [
  { emoji: "🔑", tip: "Never share your passwords — not even with your best friend!" },
  { emoji: "🎣", tip: "If someone offers free stuff online, it's probably a trick called 'phishing'." },
  { emoji: "🚫", tip: "Don't click on pop-ups that say you won something. You didn't!" },
  { emoji: "🗣️", tip: "If something online makes you feel weird or scared, tell a parent right away." },
  { emoji: "🔍", tip: "Always check links with PulseGuard before clicking when you're not sure." },
  { emoji: "📱", tip: "Don't download apps from links in messages — only from official app stores." },
];

const ChildPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8 animate-in fade-in duration-300">
      {/* Welcome header */}
      <div className="text-center mb-10">
        <Smile className="h-20 w-20 mx-auto mb-4 text-primary" />
        <h1 className="text-4xl font-black">Hi {user?.name}! 👋</h1>
        <p className="text-muted-foreground mt-2 text-lg">Let's make sure everything is safe today.</p>
      </div>

      {/* Main CTA */}
      <div className="text-center mb-10">
        <Button size="lg" onClick={() => navigate("/scanner")} className="gap-2 px-10 py-6 text-lg glow-primary">
          <Search className="h-6 w-6" /> Scan a link or message 🔍
        </Button>
        <p className="text-xs text-muted-foreground mt-3">Found something suspicious? Paste it here!</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-3xl font-black text-primary">18</p>
            <p className="text-xs text-muted-foreground">Total Scans</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <div className="flex items-center justify-center gap-1">
              <Flame className="h-5 w-5 text-suspicious" />
              <p className="text-3xl font-black text-suspicious">3</p>
            </div>
            <p className="text-xs text-muted-foreground">Day Streak 🔥</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-3xl font-black text-safe">4</p>
            <p className="text-xs text-muted-foreground">Badges Earned</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent checks */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" /> Recent Checks
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {recentChecks.map((check, i) => {
            const cfg = statusConfig[check.status];
            return (
              <div key={i} className={`flex items-center justify-between rounded-lg border p-3 ${cfg.color}`}>
                <div className="flex items-center gap-2 min-w-0">
                  <span>{cfg.emoji}</span>
                  <span className="text-sm font-mono truncate">{check.text}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-muted-foreground">{check.time}</span>
                  <Badge variant="outline" className={cfg.color}>{check.status}</Badge>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Badges */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Award className="h-5 w-5 text-suspicious" /> My Badges 🏆
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {badges.map((badge, i) => (
              <div key={i} className={`rounded-xl border p-4 text-center transition-all ${badge.earned ? "bg-accent/50 border-primary/20" : "opacity-40 grayscale"}`}>
                <badge.icon className={`h-8 w-8 mx-auto mb-2 ${badge.earned ? "text-primary" : "text-muted-foreground"}`} />
                <p className="font-semibold text-sm">{badge.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{badge.desc}</p>
                {badge.earned && <Badge className="mt-2 bg-safe/10 text-safe text-xs">Earned! ⭐</Badge>}
                {!badge.earned && <Badge variant="outline" className="mt-2 text-xs">Locked 🔒</Badge>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Safety tips */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" /> Safety Tips for You
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {safetyTips.map((tip, i) => (
            <div key={i} className="flex items-start gap-3 bg-muted/50 rounded-lg p-3">
              <span className="text-xl">{tip.emoji}</span>
              <p className="text-sm text-muted-foreground">{tip.tip}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Daily challenge */}
      <Card className="mb-8 border-primary/20 bg-accent/30">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" /> Today's Safety Challenge 🎯
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-3">
          <p className="font-semibold text-foreground">Can you find the fake message?</p>
          <p>Look at these two messages and think about which one might be a scam:</p>
          <div className="space-y-2">
            <div className="bg-background rounded-lg p-3 border border-border">
              <p className="text-sm">"Hi! Your school photo order is ready for pickup at the front desk."</p>
            </div>
            <div className="bg-background rounded-lg p-3 border border-dangerous/30">
              <p className="text-sm">"CONGRATULATIONS!!! You won a FREE iPad!!! Click HERE to claim NOW before time runs out!!!"</p>
            </div>
          </div>
          <p className="text-safe font-semibold">💡 The second one is the scam! Too many exclamation marks, "FREE" prizes, and urgency ("NOW", "before time runs out") are all red flags.</p>
        </CardContent>
      </Card>

      {/* Quick links */}
      <div className="flex flex-col items-center gap-3">
        <Button size="lg" onClick={() => navigate("/scanner")} className="gap-2 w-full max-w-sm glow-primary">
          <Search className="h-5 w-5" /> Scan Something Now
        </Button>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => navigate("/family")} className="gap-2">
            <Heart className="h-4 w-4" /> Family Page
          </Button>
          <Button variant="outline" onClick={() => navigate("/history")} className="gap-2">
            <Shield className="h-4 w-4" /> My History
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChildPage;
