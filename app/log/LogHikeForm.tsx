"use client";

import { useState, useTransition } from "react";
import type { Hiker, Species, Trail } from "@/lib/data";
import { saveHike, type SaveResult } from "./actions";
import { Tag } from "../components/ui";

const FIELD = "w-full min-h-[46px] rounded-xl border border-tb-strong bg-tb-bg px-3.5 py-3 text-[15px] text-tb-text outline-none focus:border-tb-green";
const LABEL = "text-sm font-medium text-tb-textsoft";

function Card({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-5 rounded-[18px] border border-tb-border bg-tb-surface p-6">
      <div>
        <h2 className="font-display text-[22px] font-semibold">{title}</h2>
        {sub && <p className="mt-0.5 text-sm text-tb-muted">{sub}</p>}
      </div>
      {children}
    </section>
  );
}

export default function LogHikeForm({ trails, species, hiker }: { trails: Trail[]; species: Species[]; hiker: Hiker }) {
  const [trailIds, setTrailIds] = useState<number[]>([]);
  const [pickTrail, setPickTrail] = useState<number>(trails[0]?.id ?? 0);
  const [date, setDate] = useState("");
  const [miles, setMiles] = useState("");
  const [rating, setRating] = useState(0);
  const [felt, setFelt] = useState("Moderate");
  const [comments, setComments] = useState("");
  const [sightings, setSightings] = useState<{ speciesId: number; notes: string }[]>([]);
  const [pickSpecies, setPickSpecies] = useState<number>(species[0]?.id ?? 0);
  const [sightingNote, setSightingNote] = useState("");
  const [result, setResult] = useState<SaveResult | null>(null);
  const [pending, startTransition] = useTransition();

  const nameOf = (id: number) => trails.find((t) => t.id === id)?.name ?? "";
  const speciesOf = (id: number) => species.find((s) => s.id === id);
  const milesNum = Number(miles) || 0;

  function submit() {
    startTransition(async () => {
      setResult(await saveHike({ date, milesCovered: milesNum, rating, perceivedDifficulty: felt, comments, trailIds, sightings }));
    });
  }

  return (
    <div className="flex flex-wrap items-start gap-8">
      <div className="flex min-w-0 flex-[3_1_560px] flex-col gap-5">
        <Card title="Trails you walked" sub="Add each trail in the order you hiked it. A trail can appear more than once.">
          {trailIds.length === 0 ? (
            <p className="rounded-xl border border-dashed border-tb-strong px-4 py-3 text-sm text-tb-muted">No trails yet. Every hike needs at least one.</p>
          ) : (
            <ol className="flex flex-col gap-2.5">
              {trailIds.map((id, i) => (
                <li key={`${id}-${i}`} className="flex items-center gap-3.5 rounded-xl border border-tb-strong bg-tb-bg px-3.5 py-2.5">
                  <span className="flex size-[30px] flex-none items-center justify-center rounded-full bg-tb-green font-bold text-tb-ongreen">{i + 1}</span>
                  <span className="min-w-0 flex-1 font-semibold">{nameOf(id)}</span>
                  <button type="button" aria-label={`Remove ${nameOf(id)}`} onClick={() => setTrailIds((c) => c.filter((_, j) => j !== i))} className="min-h-11 min-w-11 text-tb-muted hover:text-tb-text">Remove</button>
                </li>
              ))}
            </ol>
          )}
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex flex-[1_1_260px] flex-col gap-2">
              <label htmlFor="trail" className={LABEL}>Trail</label>
              <select id="trail" value={pickTrail} onChange={(e) => setPickTrail(Number(e.target.value))} className={FIELD}>
                {trails.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <button type="button" onClick={() => setTrailIds((c) => [...c, pickTrail])} className="min-h-[46px] rounded-full border border-tb-strong px-5 font-semibold hover:border-tb-green hover:text-tb-green">Add trail</button>
          </div>
        </Card>

        <Card title="Hike details">
          <div className="flex flex-wrap gap-4">
            <div className="flex flex-[1_1_220px] flex-col gap-2"><label htmlFor="date" className={LABEL}>Date hiked</label><input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={FIELD} /></div>
            <div className="flex flex-[1_1_220px] flex-col gap-2"><label htmlFor="miles" className={LABEL}>Miles covered</label><input id="miles" type="number" min="0" step="0.1" placeholder="0.0" value={miles} onChange={(e) => setMiles(e.target.value)} className={FIELD} /></div>
            <div className="flex flex-[1_1_220px] flex-col gap-2">
              <label htmlFor="felt" className={LABEL}>How hard did it feel?</label>
              <select id="felt" value={felt} onChange={(e) => setFelt(e.target.value)} className={FIELD}>{["Easy", "Moderate", "Hard", "Extreme"].map((o) => <option key={o}>{o}</option>)}</select>
            </div>
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className={LABEL}>Your rating</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" aria-pressed={rating === n} onClick={() => setRating(n)}
                  className={`min-w-11 rounded-full px-4 py-[11px] ${rating === n ? "bg-tb-green font-semibold text-tb-ongreen" : "border border-tb-strong bg-tb-bg font-medium text-tb-textsoft hover:border-tb-green"}`}>{n}</button>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-col gap-2">
            <label htmlFor="comments" className={LABEL}>Comments</label>
            <textarea id="comments" rows={4} value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Conditions, views, tips for the next hiker" className={`${FIELD} resize-y`} />
          </div>
        </Card>

        <Card title="Wildlife sightings" sub="Optional. Each sighting belongs to this hike and one species.">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-[1_1_220px] flex-col gap-2">
              <label htmlFor="species" className={LABEL}>Species</label>
              <select id="species" value={pickSpecies} onChange={(e) => setPickSpecies(Number(e.target.value))} className={FIELD}>{species.map((s) => <option key={s.id} value={s.id}>{s.commonName}</option>)}</select>
            </div>
            <div className="flex flex-[1_1_220px] flex-col gap-2"><label htmlFor="snotes" className={LABEL}>Notes</label><input id="snotes" value={sightingNote} onChange={(e) => setSightingNote(e.target.value)} placeholder="Where and what it was doing" className={FIELD} /></div>
            <button type="button" onClick={() => { setSightings((c) => [...c, { speciesId: pickSpecies, notes: sightingNote }]); setSightingNote(""); }} className="min-h-[46px] rounded-full border border-tb-strong px-5 font-semibold hover:border-tb-green hover:text-tb-green">Add sighting</button>
          </div>
          {sightings.map((s, i) => (
            <div key={i} className="flex items-center justify-between gap-3 rounded-xl border border-tb-strong bg-tb-bg px-4 py-3">
              <div className="min-w-0"><div className="font-semibold">{speciesOf(s.speciesId)?.commonName}</div>{s.notes && <div className="text-[13px] text-tb-muted">{s.notes}</div>}</div>
              <div className="flex items-center gap-2"><Tag>{speciesOf(s.speciesId)?.category}</Tag>
                <button type="button" aria-label="Remove sighting" onClick={() => setSightings((c) => c.filter((_, j) => j !== i))} className="min-h-11 min-w-11 text-tb-muted hover:text-tb-text">Remove</button></div>
            </div>
          ))}
        </Card>
      </div>

      <aside className="flex w-full max-w-[360px] flex-[1_1_300px] flex-col gap-4 lg:sticky lg:top-6">
        <div className="flex flex-col gap-3.5 rounded-[18px] border border-tb-border bg-tb-surface p-6">
          <div className="font-display text-xl font-semibold">When you save</div>
          <p className="text-sm text-tb-muted">These update automatically from your hike. You never enter them yourself.</p>
          <div className="flex justify-between border-t border-tb-border pt-3.5"><span className="text-tb-textsoft">Your hike count</span><span className="font-semibold">{hiker.hikeCount} <span className="text-tb-green">→ {hiker.hikeCount + 1}</span></span></div>
          <div className="flex justify-between"><span className="text-tb-textsoft">Total distance</span><span className="font-semibold">{hiker.totalDistanceWalked} <span className="text-tb-green">→ {(hiker.totalDistanceWalked + milesNum).toFixed(1)} mi</span></span></div>
          <div className="flex justify-between"><span className="text-tb-textsoft">Max elevation</span><span className="font-semibold">{hiker.maxElevationReached.toLocaleString()} ft</span></div>
          <div className="flex justify-between"><span className="text-tb-textsoft">Trail and park ratings</span><span className="font-semibold text-tb-green">Recalculated</span></div>
        </div>
        {result && (
          <div role="status" className={`rounded-xl border px-4 py-3 text-sm ${result.ok ? "border-tb-green text-tb-green" : "border-tb-danger-border bg-tb-danger-bg text-tb-danger-text"}`}>
            {result.ok ? result.message : result.error}
          </div>
        )}
        <button type="button" onClick={submit} disabled={pending} className="rounded-full bg-tb-green px-6 py-4 font-semibold text-tb-ongreen transition-colors hover:bg-tb-greenhover disabled:opacity-60">{pending ? "Saving…" : "Save hike"}</button>
      </aside>
    </div>
  );
}
