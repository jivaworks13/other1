import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Apple, HeartHandshake, Truck, Activity, Users, Leaf, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Counter } from "@/components/site/Counter";
import { submitContact } from "@/lib/api";
import hero from "@/assets/hero-food.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zero Waste Connect — Turning Surplus Food into Hope" },
      { name: "description", content: "Connect food donors with NGOs and volunteers to reduce waste and feed communities." },
      { property: "og:title", content: "Zero Waste Connect" },
      { property: "og:description", content: "Turning surplus food into hope." },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const [contact, setContact] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  const features = [
    { icon: Apple, title: "Food Donation", desc: "List surplus food in seconds with pickup details." },
    { icon: HeartHandshake, title: "NGO Requests", desc: "Browse and claim donations near your shelter." },
    { icon: Truck, title: "Volunteer Pickup", desc: "Accept tasks and deliver food to those in need." },
    { icon: Activity, title: "Live Impact Tracking", desc: "See meals saved and CO₂ prevented in real time." },
    { icon: Users, title: "Community Support", desc: "Bring restaurants, NGOs, and volunteers together." },
    { icon: Sparkles, title: "Verified Network", desc: "Trusted partners and feedback from every pickup." },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-soft)" }} />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 md:grid-cols-2 md:py-28">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Leaf className="h-3.5 w-3.5" /> Zero Waste Connect
            </div>
            <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-6xl">
              Turning surplus food into <span className="text-primary">hope</span>.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              A redistribution network linking restaurants, NGOs, and volunteers to rescue
              meals before they go to waste.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => navigate({ to: "/register", search: { role: "donor" } as any })}>
                Donate Food <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate({ to: "/register", search: { role: "ngo" } as any })}>
                Request Food
              </Button>
              <Button size="lg" variant="ghost" onClick={() => navigate({ to: "/register", search: { role: "volunteer" } as any })}>
                Join as Volunteer
              </Button>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-6 -z-10 rounded-3xl opacity-40 blur-2xl" style={{ background: "var(--gradient-hero)" }} />
            <img
              src={hero}
              alt="Volunteers packing food for donation"
              width={1536}
              height={1024}
              className="rounded-2xl shadow-[var(--shadow-elegant)]"
            />
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Everything you need to fight food waste</h2>
          <p className="mt-3 text-muted-foreground">A simple, transparent network designed for impact.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title} className="group p-6 transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-card)]">
              <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary/10 text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* IMPACT */}
      <section id="impact" className="relative overflow-hidden py-20">
        <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-hero)" }} />
        <div className="mx-auto grid max-w-7xl gap-8 px-4 text-primary-foreground sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Food Donations", value: 12480 },
            { label: "Meals Saved", value: 84200 },
            { label: "NGOs Supported", value: 326 },
            { label: "Active Volunteers", value: 1540 },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl bg-white/10 p-6 backdrop-blur">
              <div className="text-4xl font-bold"><Counter value={s.value} /></div>
              <div className="mt-2 text-sm opacity-90">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="mx-auto grid max-w-7xl gap-12 px-4 py-20 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold md:text-4xl">Our mission</h2>
          <p className="mt-4 text-muted-foreground">
            One-third of all food produced is wasted while millions go hungry. Zero Waste Connect
            bridges that gap with a simple, trusted handoff between those with extra food and those who need it most.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            {[
              "Reduce food waste at the source",
              "Empower NGOs with reliable supply",
              "Mobilize volunteers for last-mile delivery",
              "Measure CO₂ and meals rescued",
            ].map((p) => (
              <li key={p} className="flex items-start gap-2">
                <span className="mt-1 grid h-5 w-5 place-items-center rounded-full bg-primary/15 text-primary">✓</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <Card className="p-8">
          <h3 className="text-xl font-semibold">Built for the whole community</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Donors list surplus, NGOs request what they need, and volunteers handle pickup and delivery.
            Admins oversee the network and track impact.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
            {["Donor", "NGO", "Volunteer", "Admin"].map(r => (
              <div key={r} className="rounded-lg border border-border bg-secondary/40 px-3 py-2">{r}</div>
            ))}
          </div>
        </Card>
      </section>

      {/* CONTACT */}
      <section id="contact" className="mx-auto max-w-3xl px-4 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Get in touch</h2>
          <p className="mt-3 text-muted-foreground">Questions, partnerships, or feedback — we'd love to hear from you.</p>
        </div>
        <Card className="mt-8 p-6">
          <form
            className="grid gap-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!contact.name || !contact.email || !contact.message) {
                toast.error("Please fill in all fields"); return;
              }
              setSending(true);
              try {
                await submitContact(contact);
                toast.success("Message sent — we'll be in touch!");
                setContact({ name: "", email: "", message: "" });
              } catch (err: any) {
                toast.error(err.message || "Failed to send");
              } finally {
                setSending(false);
              }
            }}
          >
            <Input placeholder="Your name" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} maxLength={100} />
            <Input type="email" placeholder="Email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} maxLength={255} />
            <Textarea placeholder="Message" rows={5} value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} maxLength={1000} />
            <Button type="submit" disabled={sending}>{sending ? "Sending..." : "Send message"}</Button>
          </form>
        </Card>
      </section>

      <Footer />
    </div>
  );
}
