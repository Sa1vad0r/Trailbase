"use client";

import { useMemo, useState } from "react";
import type { Park } from "@/lib/data";
import Search from "../components/Search";
import { ParkCard } from "../components/ui";

type Item = { park: Park; firstTrailId: number; difficulties: string[]; types: string[]; surfaces: string[] };

const DIFFICULTY = ["Easy", "Moderate", "Hard"];
const TYPES = ["Loop", "Out and back", "Point to point"];
const SURFACES = ["Rocky", "Sandy", "Steep"];

function Group({ title, options, selected, onToggle }: { title: string; options: string[]; selected: string[]; onToggle: (v: string) => void }) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1 font-semibold">{title}</legend>
      {options.map((o) => (
        <label key={o} className="flex items-center gap-2.5 py-1 text-tb-textsoft">
          <input type="checkbox" checked={selected.includes(o)} onChange={() => onToggle(o)} className="size-[18px] accent-tb-green" />
          {o}
        </label>
      ))}
    </fieldset>
  );
}

export default function ParksExplorer({ items, initialQuery }: { items: Item[]; initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [permitOnly, setPermitOnly] = useState(false);
  const [diff, setDiff] = useState<string[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [surfaces, setSurfaces] = useState<string[]>([]);

  const toggle = (set: React.Dispatch<React.SetStateAction<string[]>>) => (v: string) =>
    set((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]));

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const any = (want: string[], have: string[]) => want.length === 0 || want.some((w) => have.includes(w));
    return items
      .filter(({ park, difficulties, types: tt, surfaces: ss }) => {
        const text = `${park.name} ${park.city} ${park.state}`.toLowerCase();
        return (
          (!q || text.includes(q)) &&
          (!permitOnly || park.permits.length > 0) &&
          any(diff, difficulties) &&
          any(types, tt) &&
          any(surfaces, ss)
        );
      })
      .sort((a, b) => b.park.avgRating - a.park.avgRating);
  }, [items, query, permitOnly, diff, types, surfaces]);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Search querryAction={setQuery} initial={initialQuery} placeholder="Search parks by name, city or state" className="min-w-[320px] flex-[1_1_320px]" />
        <button type="button" onClick={() => setPermitOnly((v) => !v)} aria-pressed={permitOnly}
          className={`rounded-full px-4 py-2.5 text-[13px] font-medium ${permitOnly ? "bg-tb-green font-semibold text-tb-ongreen" : "border border-tb-border bg-tb-surface text-tb-textsoft hover:border-tb-green"}`}>
          Permit required
        </button>
      </div>

      <div className="flex flex-wrap items-start gap-8 pt-6">
        <aside className="flex w-full max-w-[260px] flex-[1_1_220px] flex-col gap-7 rounded-[18px] border border-tb-border bg-tb-surface p-6">
          <Group title="Difficulty" options={DIFFICULTY} selected={diff} onToggle={toggle(setDiff)} />
          <Group title="Trail type" options={TYPES} selected={types} onToggle={toggle(setTypes)} />
          <Group title="Surface" options={SURFACES} selected={surfaces} onToggle={toggle(setSurfaces)} />
        </aside>
        <div className="min-w-0 flex-[4_1_620px]">
          <div className="mb-5 flex flex-wrap justify-between gap-3 text-tb-muted">
            <div>{results.length} {results.length === 1 ? "park" : "parks"}</div>
            <div>Sorted by <span className="font-medium text-tb-text">Average rating</span></div>
          </div>
          {results.length === 0 ? (
            <div className="rounded-[18px] border border-tb-border bg-tb-surface p-10 text-center text-tb-muted">No parks match those filters.</div>
          ) : (
            <div className="flex flex-wrap gap-5">
              {results.map(({ park, firstTrailId }) => (
                <ParkCard key={park.id} park={park} firstTrailId={firstTrailId} artHeight={140} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
