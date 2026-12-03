import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "./ProgressRing";

const PRESETS = [
  { label: "Focus 25", min: 25 },
  { label: "Deep 50", min: 50 },
  { label: "Break 5", min: 5 },
];

export function FocusTimer({ sessions, minutes, onComplete }: { sessions: number; minutes: number; onComplete: (min: number) => void }) {
  const [length, setLength] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const done = useRef(onComplete);
  done.current = onComplete;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          setRunning(false);
          done.current(length);
          toast.success("Focus session complete", { description: "Nice work — take a breather." });
          return length * 60;
        }
        return l - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, length]);

  const mm = Math.floor(left / 60).toString().padStart(2, "0");
  const ss = (left % 60).toString().padStart(2, "0");

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-1.5 rounded-full bg-aqua p-1">
        {PRESETS.map((p) => (
          <button
            key={p.min}
            onClick={() => { setLength(p.min); setLeft(p.min * 60); setRunning(false); }}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${length === p.min ? "bg-card text-forest shadow-soft" : "text-muted-foreground hover:text-forest"}`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <ProgressRing value={1 - left / (length * 60)} size={168} stroke={10} label={`${mm}:${ss}`} />
      <div className="flex gap-2">
        <Button onClick={() => setRunning((r) => !r)} className="rounded-full px-6">
          {running ? <Pause /> : <Play />} {running ? "Pause" : "Start focus"}
        </Button>
        <Button variant="outline" size="icon" className="rounded-full" aria-label="Reset timer" onClick={() => { setRunning(false); setLeft(length * 60); }}>
          <RotateCcw />
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{sessions} sessions · {minutes} focused minutes today</p>
    </div>
  );
}
