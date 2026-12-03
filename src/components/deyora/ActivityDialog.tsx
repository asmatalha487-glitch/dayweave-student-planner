import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type Activity, type Category, type Priority, fromInput, toInput } from "@/lib/schedule";

export function ActivityDialog({
  open, onOpenChange, initial, onSave, title,
}: { open: boolean; onOpenChange: (o: boolean) => void; initial: Activity; onSave: (a: Activity) => void; title: string }) {
  const [a, setA] = useState(initial);
  useEffect(() => { if (open) setA(initial); }, [open, initial]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl">
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={(e) => { e.preventDefault(); if (a.title.trim()) { onSave({ ...a, title: a.title.trim() }); onOpenChange(false); } }}
        >
          <div className="grid gap-1.5">
            <Label htmlFor="act-title">Activity</Label>
            <Input id="act-title" value={a.title} onChange={(e) => setA({ ...a, title: e.target.value })} placeholder="e.g. Football practice" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="act-start">Start time</Label>
              <Input id="act-start" type="time" value={toInput(a.start)} onChange={(e) => e.target.value && setA({ ...a, start: fromInput(e.target.value) })} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="act-dur">Duration (min)</Label>
              <Input id="act-dur" type="number" min={5} step={5} value={a.duration} onChange={(e) => setA({ ...a, duration: Math.max(5, Number(e.target.value) || 5) })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label>Priority</Label>
              <Select value={a.priority} onValueChange={(v) => setA({ ...a, priority: v as Priority })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>Type</Label>
              <Select value={a.category} onValueChange={(v) => setA({ ...a, category: v as Category })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(["study", "school", "break", "hobby", "personal", "routine"] as const).map((c) => (
                    <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter><Button type="submit" className="rounded-full">Save activity</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
