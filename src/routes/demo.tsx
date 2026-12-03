import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/deyora/Dashboard";
import { seedActivities, seedTasks } from "@/lib/schedule";
import { type PlannerState, usePlanner } from "@/lib/use-planner";

const seed = (): PlannerState => ({
  name: "Alex", activities: seedActivities(), tasks: seedTasks(), focusSessions: 2, focusMinutes: 50, changes: [],
});

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Interactive demo — DEYORA" },
      { name: "description", content: "Explore Alex's adaptive student day: edit, complete, focus and watch DEYORA re-plan in real time." },
      { property: "og:title", content: "Interactive demo — DEYORA" },
      { property: "og:description", content: "Try DEYORA's adaptive scheduling with a preloaded student day." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DemoPage,
});

function DemoPage() {
  const { state, update, reset } = usePlanner("deyora-demo-v1", seed);
  return <Dashboard demo state={state} update={update} reset={reset} />;
}
