import { useCallback, useEffect, useState } from "react";
import type { Activity, Change, Task } from "./schedule";

export interface PlannerState {
  name: string;
  activities: Activity[];
  tasks: Task[];
  focusSessions: number;
  focusMinutes: number;
  changes: Change[];
}

export function usePlanner(key: string, seed: () => PlannerState) {
  const [state, setState] = useState<PlannerState>(seed);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setState(JSON.parse(raw) as PlannerState);
    } catch {
      /* ignore corrupt saves */
    }
    setLoaded(true);
  }, [key]);

  useEffect(() => {
    if (loaded) localStorage.setItem(key, JSON.stringify(state));
  }, [key, state, loaded]);

  const update = useCallback((fn: (s: PlannerState) => PlannerState) => setState(fn), []);
  const reset = useCallback(() => setState(seed()), [seed]);
  return { state, update, reset, loaded };
}
