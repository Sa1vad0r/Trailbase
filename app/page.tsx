import Link from "next/link";
import { getHiker, getHikes, getParks, getRecentSightings, getTrails } from "@/lib/data";
import Search from "./components/Search";
import { RouteArt } from "./components/Topo";
import { Container, ParkCard, PrimaryButton, SectionHeading, SpeciesTags, StatCard } from "./components/ui";

export const metadata = { title: "Home" };
export const dynamic = "force-dynamic";

export default async function Home() {
  const [hiker, parks, hikes, sightings, trails] = await Promise.all([getHiker(), getParks(), getHikes(), getRecentSightings(), getTrails()]);
  if (hikes.length === 0) {
    return (
      <Container className="pb-20 pt-24"><h1 className="font-display text-4xl font-bold">Welcome to TrailBase</h1><p className="mt-3 text-tb-muted">You have not logged a hike yet.</p><div className="mt-6"><PrimaryButton href="/log">Log your first hike</PrimaryButton></div></Container>
    );
  }
  const latest = hikes[0];
  const latestTrail = trails.find((t) => t.id === latest.trailIds[0]) ?? trails[0];
  const latestTrails = latest.trailIds.map((id) => trails.find((t) => t.id === id)?.name).filter(Boolean);

  return (
    <>
      {/* Hero */}
      <Container className="flex flex-wrap items-center gap-12 pb-12 pt-16">
        <div className="flex flex-[1_1_480px] flex-col gap-6">
          <div className="text-[13px] font-semibold uppercase tracking-[1.4px] text-tb-green">Your hiking logbook</div>
          <h1 className="font-display text-6xl font-bold leading-[1.05] tracking-tight">Every trail you walk. Every creature you meet.</h1>
          <p className="max-w-[520px] text-lg text-tb-muted">
            Log the parks you visit, the trails you link together, and the wildlife you spot along the way. TrailBase keeps the numbers so you can keep walking.
          </p>
          <Search withButton className="max-w-[560px]" />
        </div>

        {/* Latest hike card with the trail route */}
        <Link href={`/trails/${latestTrail.id}`} className="relative flex min-h-[360px] flex-[1_1_380px] flex-col justify-end overflow-hidden rounded-[20px] border border-tb-border bg-tb-surface p-7 transition-colors hover:border-tb-green">
          <RouteArt route={latestTrail.route} start={latestTrail.start} end={latestTrail.end} topo={latestTrail.topo} dashed />
          <div className="relative flex flex-col gap-1.5">
            <div className="text-[13px] text-tb-muted">Your latest hike · {latest.date}</div>
            <div className="font-display text-[26px] font-semibold leading-tight">{latestTrails.join(" to ")}</div>
            <div className="text-tb-muted">{latest.parkName}</div>
            <div className="mt-3.5 flex gap-7">
              <div><div className="text-[22px] font-semibold">{latest.milesCovered} mi</div><div className="text-[13px] text-tb-muted">Distance</div></div>
              <div><div className="text-[22px] font-semibold">{latest.trailIds.length}</div><div className="text-[13px] text-tb-muted">Trails</div></div>
              <div><div className="text-[22px] font-semibold text-tb-green">{latest.rating.toFixed(1)}</div><div className="text-[13px] text-tb-muted">Your rating</div></div>
            </div>
          </div>
        </Link>
      </Container>

      {/* Your stats (derived from the hiker's own hikes) */}
      <Container className="flex flex-wrap gap-4 pb-14 pt-4">
        <StatCard label="Hikes logged" value={hiker.hikeCount} />
        <StatCard label="Total distance walked" value={hiker.totalDistanceWalked} unit="mi" />
        <StatCard label="Max elevation reached" value={hiker.maxElevationReached.toLocaleString()} unit="ft" />
        <StatCard label="Species spotted" value={hiker.speciesSpotted} />
      </Container>

      {/* Top parks */}
      <Container className="pb-16">
        <SectionHeading title="Top rated parks" href="/parks" linkText="View all parks" />
        <div className="flex flex-wrap gap-5">
          {parks.slice(0, 3).map((p) => (
            <ParkCard key={p.id} park={p} firstTrailId={trails.find((t) => t.parkId === p.id)?.id} />
          ))}
        </div>
      </Container>

      {/* Recent hikes + sightings */}
      <Container className="flex flex-wrap items-start gap-8 pb-16">
        <div className="min-w-0 flex-[3_1_560px]">
          <SectionHeading title="Recent hikes" href="/profile" linkText="Full history" />
          <div className="overflow-x-auto rounded-[18px] border border-tb-border bg-tb-surface">
            <div className="min-w-[560px]">
              <div className="flex border-b border-tb-border px-5 py-3.5 text-[13px] text-tb-muted">
                <div className="flex-[3]">Trail</div><div className="flex-1">Date</div><div className="flex-1">Miles</div><div className="flex-1">Rating</div><div className="flex-1">Felt</div>
              </div>
              {hikes.slice(0, 3).map((h, i) => (
                <div key={h.id} className={`flex items-center px-5 py-4 ${i < 2 ? "border-b border-tb-soft" : ""}`}>
                  <div className="flex-[3]">
                    <div className="font-semibold">{trails.find((t) => t.id === h.trailIds[0])?.name}</div>
                    <div className="text-[13px] text-tb-muted">{h.parkName}</div>
                  </div>
                  <div className="flex-1">{h.date}</div>
                  <div className="flex-1">{h.milesCovered}</div>
                  <div className="flex-1 font-semibold text-tb-green">{h.rating} / 5</div>
                  <div className="flex-1">{h.perceivedDifficulty}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="min-w-0 flex-[2_1_340px]">
          <SectionHeading title="Recent sightings" href="/wildlife" linkText="All wildlife" />
          <div className="flex flex-col gap-3">
            {sightings.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-tb-border bg-tb-surface px-[18px] py-4">
                <div><div className="font-semibold">{s.commonName}</div><div className="text-[13px] italic text-tb-muted">{s.scientificName}</div></div>
                <SpeciesTags s={s} />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </>
  );
}
