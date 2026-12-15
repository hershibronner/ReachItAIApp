"use client";
import { useState } from "react";
import type { Settings } from "@/lib/types";
import { CATEGORIES } from "@/lib/taxonomy";
import { Button, Card, CardHeader, Input, Label, Select } from "@/components/ui";
import { MarketPicker } from "@/components/planner/PlannerWizard";

export function SettingsForm({ initial }: { initial: Settings }) {
  const [s, setS] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => {
    setS({ ...s, [k]: v });
    setState("idle");
  };
  async function save() {
    setState("saving");
    await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) });
    setState("saved");
  }
  return (
    <Card>
      <CardHeader title="Business profile" />
      <div className="space-y-5 px-5 py-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="bn">Business name</Label>
            <Input id="bn" value={s.businessName} onChange={(e) => set("businessName", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="cat">Category</Label>
            <Select id="cat" value={s.category} onChange={(e) => set("category", e.target.value)}>
              <option value="">Choose…</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="cn">Contact name</Label>
            <Input id="cn" value={s.contactName} onChange={(e) => set("contactName", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="ce">Contact email</Label>
            <Input id="ce" type="email" value={s.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} />
          </div>
        </div>
        <div>
          <Label hint="pre-selected in new budget plans">Default markets</Label>
          <MarketPicker value={s.defaultMarkets} onChange={(v) => set("defaultMarkets", v)} />
        </div>
      </div>
      <div className="flex items-center justify-end gap-3 border-t border-line px-5 py-3">
        {state === "saved" && <span className="text-[12.5px] text-good">Saved</span>}
        <Button variant="primary" onClick={save} disabled={state === "saving"}>
          Save changes
        </Button>
      </div>
    </Card>
  );
}
