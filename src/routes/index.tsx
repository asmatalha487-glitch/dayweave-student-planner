import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Brain, CalendarClock, Check, Shuffle, Sparkles, Timer, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Clock3D } from "@/components/deyora/Clock3D";
import { Logo } from "@/components/deyora/Logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DEYORA — Make time your own" },
      { name: "description", content: "Your day changes. Your plan should too. DEYORA is the adaptive daily planner for students." },
      { property: "og:title", content: "DEYORA — Make time your own" },
      { property: "og:description", content: "The adaptive daily planner that re-plans your day when life gets unpredictable." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const before = [["3:00", "Mathematics"], ["4:30", "Science homework"], ["5:30", "Creative hobby"], ["6:30", "Revision"], ["7:30", "Personal time"]] as const;
const after = [["3:00", "Mathematics", "+45 min"], ["5:15", "Science homework", "moved"], ["6:15", "Revision", "moved"], ["7:15", "Creative hobby", "30 min"], ["7:45", "Personal time", "shortened"]] as const;

function Index() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <div className="bg-hero">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" className="hidden rounded-full sm:inline-flex"><Link to="/planner">Build my schedule</Link></Button>
            <Button asChild className="rounded-full"><Link to="/demo">Try demo</Link></Button>
          </div>
        </nav>

        <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-20 pt-8 sm:px-6 lg:grid-cols-2 lg:pt-16">
          <div className="animate-rise">
            <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-forest">
              <Sparkles className="size-3.5 text-primary" /> Make time your own.
            </span>
            <h1 className="mt-6 text-5xl font-bold leading-[1.02] text-forest sm:text-6xl lg:text-7xl">
              Your day changes.<br /><span className="bg-brand bg-clip-text text-transparent">Your plan should too.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-muted-foreground">
              Meet your intelligent daily companion. Plan smarter, stay focused and adapt your schedule whenever life gets unpredictable.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 rounded-full px-7 shadow-glow transition hover:-translate-y-0.5">
                <Link to="/demo">Try Interactive Demo <ArrowRight /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full bg-card/70 px-7">
                <Link to="/planner">Build My Schedule</Link>
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">No sign-up. The demo opens instantly with a sample student's day.</p>
          </div>
          <Clock3D />
        </section>
      </div>

      {/* Adaptive preview */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">The adaptive planner</p>
          <h2 className="mt-3 text-4xl font-bold text-forest">Homework took longer. Nothing breaks.</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Other apps show a plan. DEYORA rebuilds it — keeping what matters, shrinking what can flex, and protecting your sleep.</p>
        </div>
        <div className="mt-12 grid items-center gap-6 md:grid-cols-[1fr_auto_1fr]">
          <PreviewCard title="Planned" rows={before.map(([t, n]) => ({ t, n }))} />
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-forest text-forest-foreground shadow-glow"><Shuffle className="size-5" /></div>
          <PreviewCard title="Re-planned by DEYORA" highlight rows={after.map(([t, n, tag]) => ({ t, n, tag }))} />
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: Brain, title: "Adapts in one tap", text: "Running late, a surprise practice or homework overtime — your day re-flows around it." },
            { icon: Timer, title: "Built-in focus", text: "Focus sessions with a calm timer that counts towards your daily progress." },
            { icon: TrendingUp, title: "Progress you can feel", text: "Live progress rings for activities, homework and focus time." },
            { icon: CalendarClock, title: "Deadlines in view", text: "Homework with subjects, due dates and priorities next to your plan." },
            { icon: Check, title: "Protects your evening", text: "Low-priority blocks shrink first; nothing is pushed past bedtime." },
            { icon: Sparkles, title: "Made for students", text: "School stays fixed. Everything around it bends with your real day." },
          ].map((f) => (
            <div key={f.title} className="glass rounded-3xl p-6 transition duration-300 hover:-translate-y-1 hover:shadow-glow">
              <span className="grid size-10 place-items-center rounded-xl bg-aqua text-primary"><f.icon className="size-5" /></span>
              <h3 className="mt-4 text-lg font-semibold text-forest">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="rounded-[2rem] bg-forest p-10 text-center text-forest-foreground shadow-glow sm:p-14">
          <h2 className="text-3xl font-bold sm:text-4xl">Your day doesn't have to go perfectly.</h2>
          <p className="mt-3 text-mint">Your plan can evolve with you.</p>
          <Button asChild size="lg" className="mt-8 h-12 rounded-full px-8"><Link to="/demo">Try Interactive Demo <ArrowRight /></Link></Button>
        </div>
        <p className="mt-8 text-center text-xs text-muted-foreground">DEYORA · Re-imagine the everyday</p>
      </section>
    </div>
  );
}

function PreviewCard({ title, rows, highlight }: { title: string; rows: { t: string; n: string; tag?: string }[]; highlight?: boolean }) {
  return (
    <div className={`glass rounded-3xl p-5 ${highlight ? "ring-2 ring-primary/50" : ""}`}>
      <p className="mb-3 text-sm font-semibold text-forest">{title}</p>
      <ul className="space-y-2">
        {rows.map((r) => (
          <li key={r.n} className={`grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-3 py-2 text-sm ${r.tag ? "bg-aqua" : "bg-card/80"}`}>
            <span className="font-display font-semibold text-forest">{r.t}</span>
            <span className="truncate text-forest">{r.n}</span>
            {r.tag && <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-semibold uppercase text-forest">{r.tag}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
