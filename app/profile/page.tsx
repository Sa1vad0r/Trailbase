import { getHiker, getHikes, getRecentSightings, getTrails } from "@/lib/data";
import { Container, PrimaryButton, SectionHeading, SpeciesTags, StatCard } from "../components/ui";

export const metadata = { title: "Profile" };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const [hiker, hikes, trails, species] = await Promise.all([getHiker(), getHikes(), getTrails(), getRecentSightings()]);
  return (
    <>
      <Container className="flex flex-wrap items-center justify-between gap-6 pb-8 pt-14">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex size-24 items-center justify-center rounded-full border-2 border-tb-green bg-tb-chip font-display text-4xl font-bold text-tb-green">{hiker.username[0].toUpperCase()}</div>
          <div>
            <div className="text-sm text-tb-muted">Hiker profile</div>
            <h1 className="font-display text-[44px] font-bold tracking-tight">@{hiker.username}</h1>
          </div>
        </div>
        <PrimaryButton href="/log">Log a hike</PrimaryButton>
      </Container>

      <Container className="flex flex-wrap gap-4 pb-12">
        <StatCard label="Hikes logged" value={hiker.hikeCount} />
        <StatCard label="Total distance" value={hiker.totalDistanceWalked} unit="mi" />
        <StatCard label="Max elevation" value={hiker.maxElevationReached.toLocaleString()} unit="ft" />
        <StatCard label="Species spotted" value={hiker.speciesSpotted} />
      </Container>

      <Container className="flex flex-wrap items-start gap-8 pb-20">
        <div className="min-w-0 flex-[3_1_560px]">
          <SectionHeading title="Hike history" />
          <div className="overflow-x-auto rounded-[18px] border border-tb-border bg-tb-surface">
            <div className="min-w-[560px]">
              <div className="flex border-b border-tb-border px-5 py-3.5 text-[13px] text-tb-muted">
                <div className="flex-[3]">Trails</div><div className="flex-1">Date</div><div className="flex-1">Miles</div><div className="flex-1">Rating</div><div className="flex-1">Felt</div>
              </div>
              {hikes.map((h, i) => (
                <div key={h.id} className={`flex items-center px-5 py-4 ${i < hikes.length - 1 ? "border-b border-tb-soft" : ""}`}>
                  <div className="flex-[3]">
                    <div className="font-semibold">{h.trailIds.map((id) => trails.find((t) => t.id === id)?.name).join(" → ")}</div>
                    <div className="text-[13px] text-tb-muted">{h.parkName}</div>
                  </div>
                  <div className="flex-1">{h.date}</div><div className="flex-1">{h.milesCovered}</div>
                  <div className="flex-1 font-semibold text-tb-green">{h.rating} / 5</div><div className="flex-1">{h.perceivedDifficulty}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="min-w-0 flex-[2_1_340px]">
          <SectionHeading title="Wildlife logbook" />
          <div className="flex flex-col gap-3">
            {species.map((s) => (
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
