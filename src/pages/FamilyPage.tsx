import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users, Shield, ArrowRight, CheckCircle, Heart, BookOpen,
  MessageSquare, Star, AlertTriangle, Lock, Eye, Smartphone,
  Globe, TrendingUp, Award, Lightbulb, HelpCircle
} from "lucide-react";

const FamilyPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  if (user.role === "normal") {
    return (
      <div className="min-h-screen">
        {/* Hero */}
        <section className="bg-hero-gradient py-20 relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: "linear-gradient(hsl(185 72% 48%) 1px, transparent 1px), linear-gradient(90deg, hsl(185 72% 48%) 1px, transparent 1px)",
            backgroundSize: "60px 60px"
          }} />
          <div className="container relative mx-auto px-4 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 mb-6">
              <Users className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-primary-foreground mb-4">Family Protection</h1>
            <p className="text-lg text-primary-foreground/60 max-w-2xl mx-auto mb-8">
              Upgrade to a family account to protect your entire household. Monitor children's online activity, get alerts about threats, and educate your family about internet safety.
            </p>
            <Button size="lg" onClick={() => navigate("/auth?mode=family")} className="gap-2 glow-primary">
              Get started as a parent <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </section>

        {/* Why family protection */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">Why Family Protection?</h2>
            <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
              {[
                { icon: Eye, title: "Full Visibility", desc: "See all family members' scan activity in one unified dashboard. Know what threats your family encounters online." },
                { icon: AlertTriangle, title: "Real-Time Alerts", desc: "Get notified immediately when a family member encounters dangerous content. React quickly to protect them." },
                { icon: BookOpen, title: "Educational Tools", desc: "Access age-appropriate resources to teach your children about online safety. Build lasting habits together." },
              ].map((item, i) => (
                <Card key={i} className="border-border/50 hover:shadow-lg transition-all hover:-translate-y-1">
                  <CardContent className="pt-8 pb-8 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                      <item.icon className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="mb-2 font-bold text-lg">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Parent vs Child features */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-4">Two Account Types, One Mission</h2>
            <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-12">Each role is tailored to its user — comprehensive oversight for parents, friendly simplicity for children.</p>
            <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
              <Card className="border-border/50">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle>Parent Features</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-sm text-muted-foreground">
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Comprehensive family dashboard with risk overview</li>
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> View all children's scan history and results</li>
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Real-time alerts for dangerous detections</li>
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Weekly safety report summaries</li>
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Family safety tips and conversation starters</li>
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Manage multiple child accounts</li>
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Access to educational resources library</li>
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Custom alert preferences per child</li>
                  </ul>
                </CardContent>
              </Card>
              <Card className="border-border/50">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-safe/10">
                      <Heart className="h-5 w-5 text-safe" />
                    </div>
                    <CardTitle>Child Features</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-sm text-muted-foreground">
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Kid-friendly interface with emoji and colors</li>
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Simplified verdict labels (non-scary language)</li>
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Personal safety profile and progress tracking</li>
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Fun safety badges and achievements</li>
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Age-appropriate tips and learning content</li>
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Easy one-tap scanning experience</li>
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Visual streak counter for daily scanning habits</li>
                    <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> Encouraging feedback and safety reminders</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* How families use PulseGuard */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">How Families Use PulseGuard</h2>
            <div className="max-w-3xl mx-auto space-y-6">
              {[
                { step: 1, title: "Parent creates a family account", desc: "Sign up as a parent and set up your family dashboard. It takes less than a minute to get started with family protection." },
                { step: 2, title: "Add child accounts", desc: "Create accounts for each of your children. They'll get their own kid-friendly interface with simplified results." },
                { step: 3, title: "Kids learn to scan independently", desc: "Children can paste links or messages they're unsure about. The friendly interface educates them without creating fear." },
                { step: 4, title: "Parents monitor from the dashboard", desc: "View all family scanning activity, receive alerts about dangerous content, and track each child's safety awareness progress." },
                { step: 5, title: "Discuss and learn together", desc: "Use PulseGuard's tips and conversation starters to have meaningful discussions about internet safety as a family." },
              ].map((item, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg mb-1">{item.title}</h3>
                    <p className="text-muted-foreground text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Family testimonials */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">What Families Say</h2>
            <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto">
              {[
                { name: "The Johnson Family", text: "PulseGuard has become part of our daily routine. My kids now check links before clicking — something I couldn't teach them until they had a tool that made it fun and easy.", stars: 5 },
                { name: "Maria S., Mother of 2", text: "The parent dashboard gives me peace of mind. I can see what my children are encountering online and have productive conversations about digital safety.", stars: 5 },
                { name: "The Chen Family", text: "Our 8-year-old loves the badge system on the child account. She proudly shows us her 'Safety Expert' badge and teaches her younger brother what she's learned!", stars: 5 },
                { name: "Robert D., Father", text: "As a single dad, I can't always be next to my kids when they're online. PulseGuard's alerts give me confidence that I'll know if something dangerous comes up.", stars: 5 },
              ].map((t, i) => (
                <Card key={i} className="border-border/50">
                  <CardContent className="pt-6">
                    <div className="flex gap-0.5 mb-3">
                      {Array.from({ length: t.stars }).map((_, j) => (
                        <Star key={j} className="h-4 w-4 fill-suspicious text-suspicious" />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-3">"{t.text}"</p>
                    <p className="font-semibold text-sm">{t.name}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4 text-center">
            <Shield className="h-12 w-12 mx-auto mb-4 text-primary" />
            <h2 className="text-3xl font-bold mb-4">Protect Your Family Today</h2>
            <p className="text-muted-foreground max-w-lg mx-auto mb-8">It's free, private, and takes just 30 seconds to set up. Give your family the online protection they deserve.</p>
            <Button size="lg" onClick={() => navigate("/auth?mode=family")} className="gap-2 glow-primary">
              Create a Parent Account <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </section>
      </div>
    );
  }

  if (user.role === "parent") {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold mb-2">Family Hub</h1>
        <p className="text-muted-foreground mb-8">Your central resource for family online safety.</p>

        <div className="space-y-6">
          {/* Quick actions */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="border-border/50 hover:shadow-lg transition-all cursor-pointer" onClick={() => navigate("/parent-dashboard")}>
              <CardContent className="pt-6 text-center">
                <Shield className="h-8 w-8 mx-auto mb-3 text-primary" />
                <h3 className="font-bold mb-1">Dashboard</h3>
                <p className="text-xs text-muted-foreground">View family risk overview</p>
              </CardContent>
            </Card>
            <Card className="border-border/50 hover:shadow-lg transition-all cursor-pointer" onClick={() => navigate("/scanner")}>
              <CardContent className="pt-6 text-center">
                <Globe className="h-8 w-8 mx-auto mb-3 text-primary" />
                <h3 className="font-bold mb-1">Scanner</h3>
                <p className="text-xs text-muted-foreground">Scan links and messages</p>
              </CardContent>
            </Card>
            <Card className="border-border/50 hover:shadow-lg transition-all cursor-pointer" onClick={() => navigate("/history")}>
              <CardContent className="pt-6 text-center">
                <TrendingUp className="h-8 w-8 mx-auto mb-3 text-primary" />
                <h3 className="font-bold mb-1">History</h3>
                <p className="text-xs text-muted-foreground">View all scan results</p>
              </CardContent>
            </Card>
          </div>

          {/* Family tips */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Lightbulb className="h-5 w-5 text-suspicious" /> Family Safety Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <div className="flex gap-3 items-start bg-muted/50 rounded-lg p-4">
                <MessageSquare className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Have regular conversations</h4>
                  <p>Talk to your children about what they see online at least once a week. Ask open-ended questions like "Did you see anything online today that confused you?"</p>
                </div>
              </div>
              <div className="flex gap-3 items-start bg-muted/50 rounded-lg p-4">
                <Smartphone className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Set device boundaries</h4>
                  <p>Establish clear rules about when and where devices can be used. Shared spaces like the living room help you stay involved in their digital life.</p>
                </div>
              </div>
              <div className="flex gap-3 items-start bg-muted/50 rounded-lg p-4">
                <Lock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Teach password hygiene</h4>
                  <p>Help your children create strong, unique passwords for each account. Explain why they should never share passwords with friends.</p>
                </div>
              </div>
              <div className="flex gap-3 items-start bg-muted/50 rounded-lg p-4">
                <AlertTriangle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Practice with examples</h4>
                  <p>Use PulseGuard together to scan example phishing emails. Show them how to spot red flags and explain what makes something suspicious.</p>
                </div>
              </div>
              <div className="flex gap-3 items-start bg-muted/50 rounded-lg p-4">
                <Heart className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Create a safe reporting culture</h4>
                  <p>Let your children know they can always come to you if they see something concerning online — without fear of punishment or losing device access.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* How child accounts work */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><HelpCircle className="h-5 w-5 text-primary" /> How Child Accounts Work</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-3">
              <p>Children get a simplified, friendly version of PulseGuard designed specifically for younger users:</p>
              <ul className="space-y-2 ml-4">
                <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> <strong className="text-foreground">Friendly language:</strong> Results use terms like "Looks Safe", "Be Careful", and "Not Safe" instead of technical jargon.</li>
                <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> <strong className="text-foreground">Personal profile:</strong> Each child has their own profile page showing their scanning stats, safety badges, and learning progress.</li>
                <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> <strong className="text-foreground">Badges & rewards:</strong> Children earn badges for consistent scanning and learning about safety.</li>
                <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> <strong className="text-foreground">Scan history:</strong> All child scans appear in your parent dashboard for review.</li>
                <li className="flex gap-2"><CheckCircle className="h-4 w-4 text-safe shrink-0 mt-0.5" /> <strong className="text-foreground">Educational tips:</strong> Age-appropriate safety tips are shown alongside scan results.</li>
              </ul>
            </CardContent>
          </Card>

          {/* Conversation starters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-primary" /> Conversation Starters</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p className="mb-4">Use these questions to start meaningful conversations about online safety with your children:</p>
              <div className="grid gap-3 md:grid-cols-2">
                {[
                  "What would you do if someone online asked for your password?",
                  "Have you ever seen an ad that seemed too good to be true?",
                  "Do you know what to do if a stranger messages you online?",
                  "Can you tell the difference between a real website and a fake one?",
                  "What would you do if a friend sent you a suspicious link?",
                  "Why is it important to keep personal information private?",
                  "What does cyberbullying look like, and how can we prevent it?",
                  "How would you handle seeing something scary or inappropriate online?",
                ].map((q, i) => (
                  <div key={i} className="bg-muted/50 rounded-lg p-3 text-sm">
                    <span className="text-primary font-semibold mr-1">Q:</span> {q}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Age guide */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Award className="h-5 w-5 text-primary" /> Age-Appropriate Safety Guide</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              {[
                { age: "Ages 5-7", tips: "Supervise all internet use. Teach them to never share their name, school, or address. Make checking with a parent before clicking a link a habit." },
                { age: "Ages 8-10", tips: "Introduce PulseGuard for checking links. Start conversations about what 'stranger danger' means online. Teach them to recognize suspicious pop-ups." },
                { age: "Ages 11-13", tips: "Discuss social media safety and privacy settings. Teach them about phishing emails and text scams. Encourage independent use of PulseGuard." },
                { age: "Ages 14+", tips: "Talk about identity theft, online shopping safety, and protecting financial information. Discuss social engineering tactics and how to verify sources." },
              ].map((guide, i) => (
                <div key={i} className="bg-muted/50 rounded-lg p-4">
                  <Badge variant="secondary" className="mb-2">{guide.age}</Badge>
                  <p>{guide.tips}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button onClick={() => navigate("/parent-dashboard")} className="gap-2">
              <Shield className="h-4 w-4" /> Go to Dashboard
            </Button>
            <Button variant="outline" onClick={() => navigate("/scanner")} className="gap-2">
              <Globe className="h-4 w-4" /> Open Scanner
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // child role
  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <div className="text-center mb-10">
        <Shield className="h-16 w-16 mx-auto mb-4 text-primary" />
        <h1 className="text-3xl font-bold mb-3">Family Safety</h1>
        <p className="text-muted-foreground">Your parent can help keep your online world safe. Here's what you need to know!</p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">🛡️ What is PulseGuard?</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>PulseGuard is like a safety checker for the internet! When you see a link or message that looks weird, you can paste it here and we'll tell you if it's safe or not.</p>
            <p>Think of it like checking both ways before crossing the street — but for the internet! 🚦</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">🌟 Your Safety Rules</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            {[
              "Never share your password with anyone — not even your best friend!",
              "If something online makes you feel uncomfortable, tell a parent right away.",
              "Don't click on links from people you don't know.",
              "If a website asks for personal information, check with a parent first.",
              "Remember: if something sounds too good to be true, it probably is!",
              "It's OK to say 'no' to online requests that feel wrong.",
              "Always scan links with PulseGuard when you're not sure!",
            ].map((rule, i) => (
              <div key={i} className="flex items-start gap-2 bg-muted/50 rounded-lg p-3">
                <Star className="h-4 w-4 text-suspicious shrink-0 mt-0.5" />
                <span>{rule}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">🎮 Fun Safety Quiz</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>Test your safety knowledge! Think about these questions:</p>
            {[
              { q: "Someone online says they'll give you free game skins if you share your password. What do you do?", a: "Never share your password! This is a scam. 🚫" },
              { q: "You get a message saying 'You won an iPhone! Click here!' What should you do?", a: "Don't click! This is a common scam. Tell a parent. ⚠️" },
              { q: "A friend sends you a link to a funny video. Should you click it?", a: "If it looks normal and is from a friend you trust, it's probably OK. When in doubt, scan it! ✅" },
            ].map((item, i) => (
              <div key={i} className="bg-muted/50 rounded-lg p-4">
                <p className="font-semibold text-foreground mb-2">Q: {item.q}</p>
                <p className="text-safe">{item.a}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex flex-col items-center gap-3">
          <Button size="lg" onClick={() => navigate("/child-dashboard")} className="gap-2 glow-primary">
            Back to My Dashboard 🏠
          </Button>
          <Button variant="outline" onClick={() => navigate("/scanner")} className="gap-2">
            Scan Something Now 🔍
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FamilyPage;
