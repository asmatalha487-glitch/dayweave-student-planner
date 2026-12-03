import type { ReactNode } from "react";
import { useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  BookOpen, Check, Clock, Coffee, Flame, Palette, Pencil, Plus, RotateCcw, Sparkles, Sun, Trash2, Undo2, User, Wand2, Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  type Activity, type Category, type Change, type Priority, type Task,
  fmt, fromInput, insertEvent, progress, reschedule, toInput,
} from "@/lib/schedule";
import type { PlannerState } from "@/lib/use-planner";
import { ActivityDialog } from "./ActivityDialog";
import { FocusTimer } from "./FocusTimer";
import { Logo } from "./Logo";
import { ProgressRing } from "./ProgressRing";

const icons: Record<Category, typeof Sun> = { routine: Sun, school: BookOpen, study: Pencil, break: Coffee, hobby: Palette, personal: User };
const prioCls: Record<Priority, string> = {
  high: "bg-forest text-forest-foreground",
  medium: "bg-mint text-forest",
  low: "bg-aqua text-muted-foreground",
};
let uid = 0;
const newId = () => `n${Date.now().toString(36)}${++uid}`;

interface Props {
  demo: boolean;
  state: PlannerState;
  update: (fn: (s: PlannerState) => PlannerState) => void;
  reset: () => void;
  onRestart?: () => void;
}

export function Dashboard({ demo, state, update, reset, onRestart }: Props) {
  const [now, setNow] = useState(15 * 60);
  const [delay, setDelay] = useState(30);
  const [dialog, setDialog] = useState<{ mode: "add" | "edit" | "event"; a: Activity } | null>(null);
  const undoRef = useRef<Activity[] | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskSubject, setTaskSubject] = useState("");
  const [taskPrio, setTaskPrio] = useState<Priority>("medium");

  const p = useMemo(() => progress(state.activities, state.tasks), [state.activities, state.tasks]);
  const changed = new Set(state.changes.map((c) => c.id));
  const visible = state.activities.filter((a) => a.status !== "skipped");
  const deferred = state.activities.filter((a) => a.status === "skipped");
  const current = visible.find((a) => now >= a.start && now < a.start + a.duration);
  const next = visible.find((a) => a.start > now && a.status === "pending");

  const setActivities = (fn: (a: Activity[]) => Activity[], changes: Change[] = []) =>
    update((s) => ({ ...s, activities: fn(s.activities).sort((x, y) => x.start - y.start), changes }));

  const applyAdapt = (res: { activities: Activity[]; changes: Change[] }, label: string) => {
    undoRef.current = state.activities;
    setCanUndo(true);
    update((s) => ({ ...s, activities: res.activities, changes: res.changes }));
    toast.success(label, { description: res.changes.length ? `${res.changes.length} blocks adapted — your evening is protected.` : "Nothing needed to move." });
  };

  const blank = (start: number): Activity => ({ id: newId(), title: "", start, duration: 60, priority: "medium", category: "study", status: "pending", fixed: false });

  const greeting = now < 12 * 60 ? "Good morning" : now < 17 * 60 ? "Good afternoon" : "Good evening";

  return (
    <div className="min-h-screen bg-background bg-hero">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            {demo && (
              <span className="rounded-full bg-forest px-2.5 py-1 font-display text-[10px] font-bold tracking-[0.2em] text-forest-foreground">DEMO MODE</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {demo ? (
              <Button asChild variant="ghost" size="sm" className="hidden rounded-full sm:inline-flex"><Link to="/planner">Build my own</Link></Button>
            ) : (
              onRestart && <Button variant="ghost" size="sm" className="rounded-full" onClick={onRestart}>Start over</Button>
            )}
            <Button variant="outline" size="sm" className="rounded-full" onClick={() => { reset(); setCanUndo(false); toast("Reset to the original plan"); }}>
              <RotateCcw /> {demo ? "Reset demo" : "Reset"}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Greeting + stats */}
        <section className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <div className="glass animate-rise rounded-3xl p-6">
            <p className="text-sm text-muted-foreground">{greeting},</p>
            <h1 className="mt-1 text-3xl font-bold text-forest sm:text-4xl">{state.name} 👋</h1>
            <p className="mt-3 max-w-md text-sm text-muted-foreground">
              {current ? <>Right now: <b className="text-forest">{current.title}</b>. </> : null}
              {next ? <>Up next: <b className="text-forest">{next.title}</b> at {fmt(next.start)}.</> : "You're all wrapped up for today."}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-aqua/70 px-4 py-3">
              <Clock className="size-4 text-primary" />
              <label htmlFor="sim-now" className="text-sm font-medium text-forest">Current time</label>
              <Input id="sim-now" type="time" value={toInput(now)} onChange={(e) => e.target.value && setNow(fromInput(e.target.value))} className="h-8 w-32 bg-card" />
              {demo && <span className="text-xs text-muted-foreground">Simulated so you can test any moment of Alex's day</span>}
            </div>
          </div>
          <div className="glass animate-rise grid grid-cols-3 gap-2 rounded-3xl p-5 [animation-delay:80ms]">
            <Stat label="Day progress"><ProgressRing value={p.overall} /></Stat>
            <Stat label="Activities"><ProgressRing value={p.activities} /></Stat>
            <Stat label="Homework"><ProgressRing value={p.tasks} /></Stat>
            <div className="col-span-3 mt-2 flex items-center justify-center gap-2 rounded-2xl bg-aqua/70 py-2 text-sm text-forest">
              <Flame className="size-4 text-primary" /> {state.focusSessions} focus sessions · {state.focusMinutes} min
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          {/* Timeline */}
          <div className="glass rounded-3xl p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-forest">Today's plan</h2>
                <p className="text-xs text-muted-foreground">Tap ✓ to complete, ✎ to edit times and priority</p>
              </div>
              <Button size="sm" className="rounded-full" onClick={() => setDialog({ mode: "add", a: blank(now) })}><Plus /> Add activity</Button>
            </div>
            <ol className="relative space-y-2">
              {visible.map((a) => {
                const Icon = icons[a.category];
                const isNow = current?.id === a.id;
                const done = a.status === "done";
                return (
                  <li
                    key={a.id}
                    className={`group grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border p-3 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft ${
                      isNow ? "border-primary bg-mint/40" : changed.has(a.id) ? "border-primary/50 bg-aqua" : "border-transparent bg-card/70"
                    }`}
                  >
                    <div className="text-right">
                      <div className="font-display text-sm font-semibold text-forest">{fmt(a.start)}</div>
                      <div className="text-[11px] text-muted-foreground">{a.duration} min</div>
                    </div>
                    <div className="flex min-w-0 items-center gap-3">
                      <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${done ? "bg-primary text-primary-foreground" : "bg-aqua text-forest"}`}><Icon className="size-4" /></span>
                      <div className="min-w-0">
                        <div className={`truncate font-medium ${done ? "text-muted-foreground line-through" : "text-forest"}`}>{a.title}</div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${prioCls[a.priority]}`}>{a.priority}</span>
                          {a.fixed && <span className="text-[10px] text-muted-foreground">fixed</span>}
                          {isNow && <span className="text-[10px] font-semibold text-primary">● NOW</span>}
                          {changed.has(a.id) && !isNow && <span className="text-[10px] font-semibold text-primary">✦ adapted</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <IconBtn label={done ? `Mark ${a.title} not done` : `Complete ${a.title}`} onClick={() => setActivities((l) => l.map((x) => (x.id === a.id ? { ...x, status: done ? "pending" : "done" } : x)), state.changes)} active={done}><Check /></IconBtn>
                      <IconBtn label={`Edit ${a.title}`} onClick={() => setDialog({ mode: "edit", a })}><Pencil /></IconBtn>
                      <IconBtn label={`Delete ${a.title}`} onClick={() => { setActivities((l) => l.filter((x) => x.id !== a.id), state.changes); toast(`Removed “${a.title}”`); }}><Trash2 /></IconBtn>
                    </div>
                  </li>
                );
              })}
            </ol>
            {deferred.length > 0 && (
              <div className="mt-4 rounded-2xl border border-dashed border-primary/40 p-3 text-sm">
                <p className="font-medium text-forest">Moved to tomorrow</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {deferred.map((d) => (
                    <button key={d.id} onClick={() => setActivities((l) => l.filter((x) => x.id !== d.id))} className="rounded-full bg-aqua px-3 py-1 text-xs text-forest hover:bg-mint" title="Dismiss">
                      {d.title} ×
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {/* Adaptive engine */}
            <div className="overflow-hidden rounded-3xl bg-forest p-6 text-forest-foreground shadow-glow">
              <div className="flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground"><Sparkles className="size-4" /></span>
                <div>
                  <h2 className="text-lg font-semibold">Adaptive re-plan</h2>
                  <p className="text-xs text-mint">Life happened? Tell DEYORA and your day reshapes itself.</p>
                </div>
              </div>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <Scenario icon={Clock} title="Running late" text={`Everything from ${fmt(now)} slips`} onClick={() => applyAdapt(reschedule(state.activities, now, delay), `Re-planned for a ${delay} min delay`)} />
                <Scenario icon={Pencil} title="Homework ran long" text="+45 min on current task" onClick={() => applyAdapt(reschedule(state.activities, now, 45), "Homework overtime absorbed")} />
                <Scenario icon={Zap} title="Surprise event" text="Add something unplanned" onClick={() => setDialog({ mode: "event", a: { ...blank(now + 60), title: "Football practice", priority: "high", category: "hobby" } })} />
                <Scenario icon={Wand2} title="Big delay" text="Lost 2.5 hours" onClick={() => applyAdapt(reschedule(state.activities, now, 150), "Big delay handled")} />
              </div>
              <div className="mt-5">
                <div className="flex justify-between text-xs text-mint"><span>Delay for “Running late”</span><span>{delay} min</span></div>
                <Slider className="mt-2" min={10} max={180} step={5} value={[delay]} onValueChange={(v) => setDelay(v[0] ?? 30)} aria-label="Delay in minutes" />
              </div>
              {state.changes.length > 0 && (
                <div className="mt-5 rounded-2xl bg-card/10 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">What changed</p>
                    {canUndo && (
                      <button className="flex items-center gap-1 text-xs text-mint hover:text-forest-foreground" onClick={() => { if (undoRef.current) update((s) => ({ ...s, activities: undoRef.current ?? s.activities, changes: [] })); setCanUndo(false); }}>
                        <Undo2 className="size-3" /> Undo
                      </button>
                    )}
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {state.changes.map((c) => (
                      <li key={c.id + c.kind} className="flex justify-between gap-3">
                        <span><span className="mr-1.5 rounded bg-primary/30 px-1.5 py-0.5 text-[10px] uppercase">{c.kind}</span>{c.title}</span>
                        <span className="text-right text-mint">{c.detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Focus */}
            <div className="glass rounded-3xl p-6">
              <h2 className="mb-4 text-lg font-semibold text-forest">Focus session</h2>
              <FocusTimer
                sessions={state.focusSessions}
                minutes={state.focusMinutes}
                onComplete={(m) => update((s) => ({ ...s, focusSessions: s.focusSessions + 1, focusMinutes: s.focusMinutes + m }))}
              />
            </div>
          </div>
        </section>

        {/* Homework */}
        <section className="glass mt-6 rounded-3xl p-5 sm:p-6">
          <h2 className="text-xl font-semibold text-forest">Homework & deadlines</h2>
          <form
            className="mt-4 grid gap-2 sm:grid-cols-[2fr_1fr_8rem_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              if (!taskTitle.trim()) return;
              const t: Task = { id: newId(), title: taskTitle.trim(), subject: taskSubject.trim() || "General", due: "This week", priority: taskPrio, done: false, estimate: 45 };
              update((s) => ({ ...s, tasks: [t, ...s.tasks] }));
              setTaskTitle(""); setTaskSubject("");
              toast.success("Homework added");
            }}
          >
            <Input aria-label="Homework title" placeholder="Add homework, e.g. Chemistry quiz prep" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} className="bg-card" />
            <Input aria-label="Subject" placeholder="Subject" value={taskSubject} onChange={(e) => setTaskSubject(e.target.value)} className="bg-card" />
            <PrioritySelect value={taskPrio} onChange={setTaskPrio} label="New homework priority" />
            <Button type="submit" className="rounded-full"><Plus /> Add homework</Button>
          </form>
          <ul className="mt-4 grid gap-2 md:grid-cols-2">
            {state.tasks.map((t) => (
              <li key={t.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-card/80 p-3 transition hover:shadow-soft">
                <button
                  aria-label={t.done ? `Mark ${t.title} not done` : `Complete ${t.title}`}
                  onClick={() => update((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)) }))}
                  className={`grid size-6 place-items-center rounded-full border-2 transition ${t.done ? "border-primary bg-primary text-primary-foreground" : "border-mint hover:border-primary"}`}
                >
                  {t.done && <Check className="size-3.5" />}
                </button>
                <div className="min-w-0">
                  <div className={`truncate text-sm font-medium ${t.done ? "text-muted-foreground line-through" : "text-forest"}`}>{t.title}</div>
                  <div className="text-xs text-muted-foreground">{t.subject} · due {t.due} · ~{t.estimate} min</div>
                </div>
                <div className="flex items-center gap-1">
                  <PrioritySelect compact value={t.priority} label={`Priority for ${t.title}`} onChange={(v) => update((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === t.id ? { ...x, priority: v } : x)) }))} />
                  <IconBtn label={`Delete ${t.title}`} onClick={() => update((s) => ({ ...s, tasks: s.tasks.filter((x) => x.id !== t.id) }))}><Trash2 /></IconBtn>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>

      {dialog && (
        <ActivityDialog
          open
          onOpenChange={(o) => !o && setDialog(null)}
          initial={dialog.a}
          title={dialog.mode === "edit" ? "Edit activity" : dialog.mode === "event" ? "Add a surprise event" : "Add activity"}
          onSave={(a) => {
            if (dialog.mode === "event") applyAdapt(insertEvent(state.activities, a), `“${a.title}” added — day re-planned`);
            else if (dialog.mode === "edit") setActivities((l) => l.map((x) => (x.id === a.id ? a : x)), state.changes);
            else { setActivities((l) => [...l, a], state.changes); toast.success(`Added “${a.title}”`); }
          }}
        />
      )}
    </div>
  );
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return <div className="flex flex-col items-center gap-2">{children}<span className="text-xs text-muted-foreground">{label}</span></div>;
}

function IconBtn({ label, onClick, children, active }: { label: string; onClick: () => void; children: ReactNode; active?: boolean }) {
  return (
    <button aria-label={label} title={label} onClick={onClick} className={`grid size-8 place-items-center rounded-full transition [&_svg]:size-4 ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-aqua hover:text-forest"}`}>
      {children}
    </button>
  );
}

function Scenario({ icon: Icon, title, text, onClick }: { icon: typeof Sun; title: string; text: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="group rounded-2xl bg-card/10 p-3 text-left transition hover:-translate-y-0.5 hover:bg-card/20">
      <Icon className="size-4 text-primary" />
      <div className="mt-2 text-sm font-semibold">{title}</div>
      <div className="text-xs text-mint">{text}</div>
    </button>
  );
}

function PrioritySelect({ value, onChange, label, compact }: { value: Priority; onChange: (p: Priority) => void; label: string; compact?: boolean }) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as Priority)}>
      <SelectTrigger aria-label={label} className={compact ? "h-7 w-24 rounded-full text-xs" : "bg-card"}><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="high">High</SelectItem>
        <SelectItem value="medium">Medium</SelectItem>
        <SelectItem value="low">Low</SelectItem>
      </SelectContent>
    </Select>
  );
}
