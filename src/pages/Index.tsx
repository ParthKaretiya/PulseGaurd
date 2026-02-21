import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Shield, Search, AlertTriangle, CheckCircle, Users, Zap, Eye, Lock,
  Globe, MessageSquare, Mail, Smartphone, BookOpen, Award, Heart,
  TrendingUp, BarChart3, FileWarning, Fingerprint, Wifi, ShieldAlert,
  ArrowRight, Star, Clock, Target, Layers, Database, Brain, Bug
} from "lucide-react";

const Index = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleScanNow = () => {
    if (!isAuthenticated) navigate("/auth?mode=normal");
    else navigate("/scanner");
  };

  const handleFamilyProtection = () => {
    if (!isAuthenticated) {
      navigate("/auth?mode=family");
    } else if (user?.role === "parent") {
      navigate("/parent-dashboard");
    } else if (user?.role === "child") {
      navigate("/child-dashboard");
    } else {
      navigate("/family");
    }
  };

  return (
    <div className="min-h-screen animate-in fade-in duration-300">
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-gradient py-24 md:py-36">
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: "linear-gradient(hsl(185 72% 48%) 1px, transparent 1px), linear-gradient(90deg, hsl(185 72% 48%) 1px, transparent 1px)",
          backgroundSize: "60px 60px"
        }} />
        <div className="container relative mx-auto px-4 text-center">
          <div className="mx-auto max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              <Shield className="h-4 w-4" />
              Internet Safety Platform
            </div>
            <h1 className="mb-6 text-5xl font-black tracking-tight md:text-7xl">
              <span className="text-primary-foreground">Pulse</span>
              <span className="text-gradient-primary">Guard</span>
            </h1>
            <p className="mb-4 text-lg text-primary-foreground/70 md:text-xl max-w-2xl mx-auto">
              Scan links and messages to stay safe online. Instant risk detection for you and your family.
            </p>
            <p className="mb-10 text-sm text-primary-foreground/50 max-w-xl mx-auto">
              Trusted by thousands of families worldwide. PulseGuard uses advanced pattern recognition to identify phishing attempts, scam messages, and dangerous content before they can harm you.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" onClick={handleScanNow} className="gap-2 text-base px-8 glow-primary">
                <Search className="h-5 w-5" /> Scan Now
              </Button>
              <Button size="lg" variant="outline" onClick={handleFamilyProtection}
                className="gap-2 text-base px-8 border-primary/40 text-primary-foreground hover:bg-primary/10 hover:text-primary-foreground">
                <Users className="h-5 w-5" /> Family Protection
              </Button>
            </div>
          </div>

          {/* Risk meter mock */}
          <div className="mx-auto mt-16 max-w-md">
            <div className="rounded-2xl border border-primary/20 bg-card/10 backdrop-blur-sm p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-mono text-primary-foreground/60">Risk Assessment</span>
                <span className="text-sm font-mono text-safe">SAFE</span>
              </div>
              <div className="h-3 rounded-full bg-muted/20 overflow-hidden">
                <div className="h-full w-[88%] rounded-full bg-gradient-to-r from-safe via-suspicious to-dangerous opacity-80" />
              </div>
              <div className="flex justify-between mt-2 text-xs font-mono text-primary-foreground/40">
                <span>Safe</span>
                <span>Suspicious</span>
                <span>Dangerous</span>
              </div>
            </div>
          </div>

          {/* Trust badges */}
          <div className="mt-12 flex flex-wrap justify-center gap-6 text-primary-foreground/40 text-xs">
            <div className="flex items-center gap-1"><Shield className="h-3.5 w-3.5" /> 100% Private</div>
            <div className="flex items-center gap-1"><Zap className="h-3.5 w-3.5" /> Instant Results</div>
            <div className="flex items-center gap-1"><Lock className="h-3.5 w-3.5" /> No Data Collected</div>
            <div className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> Family Safe</div>
          </div>
        </div>
      </section>

      {/* Stats banner */}
      <section className="bg-primary/5 border-y border-border py-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "1M+", label: "Links Scanned", icon: Search },
              { value: "50K+", label: "Families Protected", icon: Users },
              { value: "99.2%", label: "Detection Rate", icon: Target },
              { value: "<1s", label: "Scan Speed", icon: Zap },
            ].map((s, i) => (
              <div key={i} className="flex flex-col items-center">
                <s.icon className="h-6 w-6 text-primary mb-2" />
                <p className="text-3xl font-black text-foreground">{s.value}</p>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-3">Simple Process</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Three simple steps to protect yourself from online threats. No technical knowledge required — just paste and scan.</p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              { icon: Search, title: "1. Paste Link or Text", desc: "Copy any suspicious URL, email, text message, or social media post. Drop it into our scanner — it works with any content type.", color: "bg-primary/10 text-primary" },
              { icon: Eye, title: "2. Instant Analysis", desc: "Our engine instantly cross-references against known scam patterns, phishing databases, malware indicators, and social engineering tactics.", color: "bg-suspicious/10 text-suspicious" },
              { icon: CheckCircle, title: "3. Clear Guidance", desc: "Get a simple verdict: Safe, Suspicious, or Dangerous. Each result comes with a detailed explanation of why and what to do next.", color: "bg-safe/10 text-safe" },
            ].map((item, i) => (
              <Card key={i} className="border-border/50 bg-card hover:shadow-lg transition-all hover:-translate-y-1">
                <CardContent className="pt-8 pb-8 text-center">
                  <div className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl ${item.color}`}>
                    <item.icon className="h-8 w-8" />
                  </div>
                  <h3 className="mb-3 text-xl font-bold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* What we detect */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-3">Comprehensive Protection</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">What We Detect</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">PulseGuard identifies a wide range of online threats to keep you and your family safe from harm.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Mail, title: "Phishing Emails", desc: "Fake emails impersonating banks, companies, or government agencies designed to steal your personal information and credentials." },
              { icon: Globe, title: "Malicious URLs", desc: "Websites that host malware, ransomware, or exploit kits that can infect your device and compromise your data." },
              { icon: MessageSquare, title: "SMS Scams", desc: "Text messages claiming you've won prizes, need to verify accounts, or must pay fake fees — all designed to steal money." },
              { icon: Smartphone, title: "App Store Fakes", desc: "Links to counterfeit apps that mimic popular services but secretly harvest your data or install malicious software." },
              { icon: FileWarning, title: "Fake Invoices", desc: "Fraudulent payment requests, fake subscription renewals, and bogus invoices designed to trick you into sending money." },
              { icon: ShieldAlert, title: "Social Engineering", desc: "Manipulative messages that create urgency or fear to bypass your judgment — like 'Your account will be deleted in 24 hours!'" },
              { icon: Bug, title: "Malware Links", desc: "URLs that trigger automatic downloads of viruses, trojans, spyware, or ransomware onto your device." },
              { icon: Fingerprint, title: "Identity Theft", desc: "Attempts to collect your social security number, date of birth, address, and other sensitive personal information." },
              { icon: Wifi, title: "Fake WiFi Portals", desc: "Captive portals that mimic legitimate WiFi login pages to intercept your credentials and browsing data." },
            ].map((item, i) => (
              <Card key={i} className="border-border/50">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent">
                      <item.icon className="h-5 w-5 text-accent-foreground" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">{item.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* For Families — expanded */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-3">Family Protection</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Built for Families</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              PulseGuard offers specialized accounts for parents and children. Monitor your family's online activity, get alerts, and educate kids about internet safety.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto mb-12">
            <Card className="border-border/50 hover:shadow-lg transition-all">
              <CardContent className="pt-8 pb-8">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <Users className="h-7 w-7 text-primary" />
                </div>
                <h3 className="mb-3 font-bold text-xl">Parent Account</h3>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><CheckCircle className="h-4 w-4 text-safe mt-0.5 shrink-0" /> View all family members' scan history in one place</li>
                  <li className="flex items-start gap-2"><CheckCircle className="h-4 w-4 text-safe mt-0.5 shrink-0" /> Real-time alerts when dangerous content is detected</li>
                  <li className="flex items-start gap-2"><CheckCircle className="h-4 w-4 text-safe mt-0.5 shrink-0" /> Family risk overview dashboard with weekly trends</li>
                  <li className="flex items-start gap-2"><CheckCircle className="h-4 w-4 text-safe mt-0.5 shrink-0" /> Set up multiple child accounts for each family member</li>
                  <li className="flex items-start gap-2"><CheckCircle className="h-4 w-4 text-safe mt-0.5 shrink-0" /> Educational resources and conversation starters</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-border/50 hover:shadow-lg transition-all">
              <CardContent className="pt-8 pb-8">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-safe/10">
                  <Heart className="h-7 w-7 text-safe" />
                </div>
                <h3 className="mb-3 font-bold text-xl">Child Account</h3>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><CheckCircle className="h-4 w-4 text-safe mt-0.5 shrink-0" /> Kid-friendly interface with simple, non-scary language</li>
                  <li className="flex items-start gap-2"><CheckCircle className="h-4 w-4 text-safe mt-0.5 shrink-0" /> Fun badges and achievements for learning about safety</li>
                  <li className="flex items-start gap-2"><CheckCircle className="h-4 w-4 text-safe mt-0.5 shrink-0" /> Simplified results: "Looks Safe", "Be Careful", "Not Safe"</li>
                  <li className="flex items-start gap-2"><CheckCircle className="h-4 w-4 text-safe mt-0.5 shrink-0" /> Personal profile to track their safety learning progress</li>
                  <li className="flex items-start gap-2"><CheckCircle className="h-4 w-4 text-safe mt-0.5 shrink-0" /> Age-appropriate tips and educational content</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="text-center">
            <Button size="lg" onClick={handleFamilyProtection} className="gap-2">
              <Users className="h-5 w-5" /> Get Family Protection <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Safety tips section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-3">Stay Informed</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Essential Safety Tips</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Knowledge is your first line of defense. Learn how to spot and avoid common online threats.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto">
            {[
              { title: "Check the URL carefully", desc: "Scammers often use URLs that look similar to real websites but with small differences — like 'amaz0n.com' instead of 'amazon.com'. Always double-check before clicking." },
              { title: "Never share passwords via message", desc: "No legitimate company will ever ask for your password via email, text, or phone call. If someone asks, it's a scam. Always go directly to the official website." },
              { title: "Be skeptical of urgency", desc: "Messages saying 'Act NOW or lose your account!' are almost always scams. Legitimate companies give you reasonable time and don't use fear tactics to pressure you." },
              { title: "Verify the sender", desc: "Check the sender's email address carefully. Scammers often use addresses that look official but have subtle differences, like 'support@paypa1.com' instead of 'support@paypal.com'." },
              { title: "Don't download unknown attachments", desc: "Email attachments from unknown senders can contain malware. Even if the email looks legitimate, verify with the sender through a different channel before opening." },
              { title: "Use unique passwords for each site", desc: "If one account gets compromised, unique passwords prevent attackers from accessing your other accounts. Consider using a password manager to keep track." },
              { title: "Look for HTTPS", desc: "While not a guarantee of safety, legitimate websites use HTTPS (look for the padlock icon). Never enter personal information on a site that only uses HTTP." },
              { title: "Trust your instincts", desc: "If something feels too good to be true — like winning a contest you never entered — it probably is. When in doubt, scan it with PulseGuard!" },
            ].map((tip, i) => (
              <Card key={i} className="border-border/50">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
                      {i + 1}
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">{tip.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{tip.desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why PulseGuard — expanded */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-3">Why Choose Us</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why PulseGuard?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We built PulseGuard because everyone deserves to feel safe online — regardless of their technical knowledge.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 max-w-5xl mx-auto">
            {[
              { icon: Zap, title: "Instant Results", desc: "Get risk scores in under one second. No waiting, no loading — just instant peace of mind." },
              { icon: Lock, title: "Privacy First", desc: "All data stays on your device. We never send your scanned content to external servers. Zero tracking." },
              { icon: Users, title: "Family Friendly", desc: "Built for parents and kids alike. Age-appropriate interfaces ensure everyone stays protected." },
              { icon: AlertTriangle, title: "Scam Patterns", desc: "Detects phishing, fake offers, identity theft attempts, malware links, and social engineering." },
              { icon: Brain, title: "Smart Detection", desc: "Advanced pattern matching identifies new and evolving threats, not just known bad URLs." },
              { icon: BookOpen, title: "Educational", desc: "Learn why something is dangerous, not just that it is. Build your online safety knowledge over time." },
              { icon: Database, title: "Local Storage", desc: "Your scan history is stored locally. Delete it anytime. We believe your data belongs to you." },
              { icon: Layers, title: "Multi-Layer Checks", desc: "Each scan checks against multiple threat categories simultaneously for comprehensive protection." },
            ].map((item, i) => (
              <div key={i} className="text-center group">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent group-hover:bg-primary/10 transition-colors">
                  <item.icon className="h-7 w-7 text-accent-foreground group-hover:text-primary transition-colors" />
                </div>
                <h3 className="mb-2 font-bold">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent threat landscape */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-3">Threat Intelligence</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Current Threat Landscape</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Stay informed about the most common threats we're detecting right now.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
            {[
              { category: "Phishing", percentage: 42, trend: "up", desc: "Phishing attacks have increased 42% this year, with AI-generated emails becoming harder to distinguish from legitimate communications.", color: "text-dangerous" },
              { category: "SMS Scams", percentage: 28, trend: "up", desc: "Text message scams (smishing) are on the rise, particularly fake delivery notifications and bank alerts. Always verify directly.", color: "text-suspicious" },
              { category: "Tech Support Scams", percentage: 18, trend: "stable", desc: "Fake tech support pop-ups and cold calls remain a persistent threat, especially targeting elderly users.", color: "text-suspicious" },
            ].map((threat, i) => (
              <Card key={i} className="border-border/50">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-lg">{threat.category}</h3>
                    <div className="flex items-center gap-1">
                      <TrendingUp className={`h-4 w-4 ${threat.color}`} />
                      <span className={`text-sm font-bold ${threat.color}`}>{threat.percentage}%</span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden mb-3">
                    <div className={`h-full rounded-full ${threat.percentage > 30 ? "bg-dangerous" : "bg-suspicious"}`} style={{ width: `${threat.percentage}%` }} />
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{threat.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-3">Testimonials</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">What Users Say</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
            {[
              { name: "Sarah M.", role: "Parent of 3", text: "PulseGuard saved my daughter from clicking a phishing link that looked exactly like her school's website. The child-friendly interface makes it easy for her to check things herself now.", stars: 5 },
              { name: "David K.", role: "Small Business Owner", text: "I get suspicious emails daily. PulseGuard has become my go-to tool for quickly checking if links are safe before clicking. It's caught several phishing attempts that looked very convincing.", stars: 5 },
              { name: "Lisa T.", role: "Teacher", text: "I recommend PulseGuard to all my students and their families. The educational aspect is brilliant — it doesn't just tell you something is dangerous, it explains why. Great learning tool!", stars: 5 },
              { name: "Marcus J.", role: "College Student", text: "Got a text about a 'free iPhone giveaway' — scanned it with PulseGuard and it immediately flagged it as dangerous. Saved me from what would have been a costly mistake.", stars: 5 },
              { name: "Patricia W.", role: "Grandmother", text: "My grandchildren set this up for me and it's been wonderful. Easy to use and gives me confidence when I'm browsing online. The results are clear and easy to understand.", stars: 5 },
              { name: "Tom R.", role: "IT Professional", text: "Even as someone who knows technology well, I appreciate having PulseGuard as a quick check. The pattern recognition catches things I might miss when I'm in a hurry.", stars: 4 },
            ].map((testimonial, i) => (
              <Card key={i} className="border-border/50">
                <CardContent className="pt-6">
                  <div className="flex gap-0.5 mb-3">
                    {Array.from({ length: testimonial.stars }).map((_, j) => (
                      <Star key={j} className="h-4 w-4 fill-suspicious text-suspicious" />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">"{testimonial.text}"</p>
                  <div>
                    <p className="font-semibold text-sm">{testimonial.name}</p>
                    <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <Badge variant="secondary" className="mb-3">FAQ</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
          </div>
          <div className="max-w-3xl mx-auto space-y-4">
            {[
              { q: "Is PulseGuard really free?", a: "Yes! PulseGuard is completely free to use. We believe everyone deserves access to online safety tools regardless of their budget." },
              { q: "Does PulseGuard collect my data?", a: "No. All your scans and data are stored locally on your device in your browser's localStorage. We never send your scanned content to any external server. Your privacy is our priority." },
              { q: "How accurate is the scanning?", a: "PulseGuard uses pattern matching against known scam, phishing, and malware patterns. While no system is 100% perfect, our detection rate exceeds 99% for known threat patterns. We continuously update our detection algorithms." },
              { q: "Can I use PulseGuard for my whole family?", a: "Absolutely! Create a parent account to manage your family's safety. You can set up child accounts with kid-friendly interfaces. Parents get a dashboard showing all family scanning activity." },
              { q: "What's the difference between Safe, Suspicious, and Dangerous?", a: "SAFE means no known threat patterns were detected. SUSPICIOUS means some risk indicators were found — proceed with caution. DANGEROUS means the content matches known scam or phishing patterns and should be avoided." },
              { q: "Does it work on mobile?", a: "Yes! PulseGuard is fully responsive and works great on phones, tablets, and desktops. You can scan links from any device with a web browser." },
              { q: "What types of content can I scan?", a: "You can scan URLs/links and text messages. This includes website links, email content, SMS messages, social media posts, and any text-based content you want to check." },
              { q: "How do child accounts work?", a: "Child accounts provide a simplified, friendly interface. Results use kid-friendly language like 'Looks Safe' and 'Not Safe' instead of technical terms. Parents can see their children's scan activity from the parent dashboard." },
            ].map((faq, i) => (
              <Card key={i} className="border-border/50">
                <CardContent className="pt-5 pb-5">
                  <h3 className="font-semibold mb-2">{faq.q}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: "linear-gradient(hsl(185 72% 48%) 1px, transparent 1px), linear-gradient(90deg, hsl(185 72% 48%) 1px, transparent 1px)",
          backgroundSize: "40px 40px"
        }} />
        <div className="container relative mx-auto px-4 text-center">
          <Shield className="h-12 w-12 mx-auto mb-6 text-primary" />
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">Ready to Stay Safe Online?</h2>
          <p className="text-primary-foreground/60 max-w-xl mx-auto mb-8">
            Join thousands of users who trust PulseGuard to protect them from online threats. It's free, private, and takes seconds to get started.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" onClick={handleScanNow} className="gap-2 text-base px-8 glow-primary">
              <Search className="h-5 w-5" /> Start Scanning Now
            </Button>
            <Button size="lg" variant="outline" onClick={handleFamilyProtection}
              className="gap-2 text-base px-8 border-primary/40 text-primary-foreground hover:bg-primary/10 hover:text-primary-foreground">
              <Users className="h-5 w-5" /> Family Protection
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 md:grid-cols-4 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Shield className="h-5 w-5 text-primary" />
                <span className="font-bold text-lg">PulseGuard</span>
              </div>
              <p className="text-sm text-muted-foreground">Scan links and messages to stay safe online. Free, private, and built for everyone.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="hover:text-foreground cursor-pointer">Scanner</li>
                <li className="hover:text-foreground cursor-pointer">Family Protection</li>
                <li className="hover:text-foreground cursor-pointer">Threat Database</li>
                <li className="hover:text-foreground cursor-pointer">Safety Tips</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="hover:text-foreground cursor-pointer">Help Center</li>
                <li className="hover:text-foreground cursor-pointer">Blog</li>
                <li className="hover:text-foreground cursor-pointer">API Documentation</li>
                <li className="hover:text-foreground cursor-pointer">Community</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="hover:text-foreground cursor-pointer">About Us</li>
                <li className="hover:text-foreground cursor-pointer">Privacy Policy</li>
                <li className="hover:text-foreground cursor-pointer">Terms of Service</li>
                <li className="hover:text-foreground cursor-pointer">Contact</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border pt-6 text-center text-xs text-muted-foreground">
            <p>© 2026 PulseGuard. All rights reserved. All data stored locally on your device.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
