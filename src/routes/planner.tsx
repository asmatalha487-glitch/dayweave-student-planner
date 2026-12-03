import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dashboard } from "@/components/deyora/Dashboard";
import { Logo } from "@/components/deyora/Logo";
import { type Prefs, fromInput, generatePlan, toInput } from "@/lib/schedule";
import { type PlannerState, usePlanner } from "@/lib/use-planner";

export const Route = createFileRoute("/planner")({
  head: () => ({
    meta: [
      { title: "Build my schedule — DEYORA" },
      { name: "description", content: "Answer a few questions and DEYORA builds an adaptive daily plan around your school day." },
      { property: "og:title", content: "Build my schedule — DEYORA" },
      { property: "og:description", content: "Create your own adaptive student schedule in under a minute." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlannerPage,
});

const PREFS_KEY = "deyora-prefs-v1";
const defaults: Prefs = { name: "", wake: 7 * 60, sleep: 22 * 60, schoolStart: 8 * 60, schoolEnd: 14 * 60, subjects: ["Mathematics", "Science"], hobby: "Guitar practice" };

function PlannerPage() {
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) setPrefs(JSON.parse(raw) as Prefs);
    setReady(true);
  }, []);
  if (!ready) return <div className="min-h-screen bg-background" />;
  if (!prefs) return <Onboarding onDone={(p) => { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); localStorage.removeItem("deyora-user-v1"); setPrefs(p); }} />;
  return <MyPlanner prefs={prefs} onRestart={() => { localStorage.removeItem(PREFS_KEY); localStorage.removeItem("deyora-user-v1"); setPrefs(null); }} />;
}

function MyPlanner({ prefs, onRestart }: { prefs: Prefs; onRestart: () => void }) {
  const seed = useCallback((): PlannerState => ({
    name: prefs.name || "there", activities: generatePlan(prefs), tasks: [], focusSessions: 0, focusMinutes: 0, changes: [],
  }), [prefs]);
  const { state, update, reset } = usePlanner("deyora-user-v1", seed);
  return <Dashboard demo={false} state={state} update={update} reset={reset} onRestart={onRestart} />;
}

function Onboarding({ onDone }: { onDone: (p: Prefs) => void }) {
  const [p, setP] = useState(defaults);
  const [subjects, setSubjects] = useState(defaults.subjects.join(", "));
  const time = (k: "wake" | "sleep" | "schoolStart" | "schoolEnd", label: string) => (
    <div className="grid gap-1.5">
      <Label htmlFor={k}>{label}</Label>
      <Input id={k} type="time" value={toInput(p[k])} onChange={(e) => e.target.value && setP({ ...p, [k]: fromInput(e.target.value) })} className="bg-card" />
    </div>
  );
  return (
    <div className="min-h-screen bg-background bg-hero px-4 py-6">
      <div className="mx-auto max-w-xl">
        <Logo />
        <form
          className="glass animate-rise mt-10 grid gap-5 rounded-3xl p-6 sm:p-8"
          onSubmit={(e) => { e.preventDefault(); onDone({ ...p, subjects: subjects.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 5) }); }}
        >
          <div>
            <h1 className="text-3xl font-bold text-forest">Let's build your day</h1>
            <p className="mt-1 text-sm text-muted-foreground">Four quick answers. You can change everything afterwards.</p>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="name">Your first name</Label>
            <Input id="name" required value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} placeholder="Sam" className="bg-card" />
          </div>
          <div className="grid grid-cols-2 gap-3">{time("wake", "Wake up")}{time("sleep", "Bedtime")}</div>
          <div className="grid grid-cols-2 gap-3">{time("schoolStart", "School starts")}{time("schoolEnd", "School ends")}</div>
          <div className="grid gap-1.5">
            <Label htmlFor="subjects">Subjects to study today</Label>
            <Input id="subjects" value={subjects} onChange={(e) => setSubjects(e.target.value)} placeholder="Mathematics, Science" className="bg-card" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="hobby">A hobby you want time for</Label>
            <Input id="hobby" value={p.hobby} onChange={(e) => setP({ ...p, hobby: e.target.value })} className="bg-card" />
          </div>
          <Button type="submit" size="lg" className="rounded-full">Generate my plan <ArrowRight /></Button>
        </form>
      </div>
    </div>
  );
}
