import Link from "next/link";
import { notFound } from "next/navigation";
import { getPark, getSpeciesByIds, getTrail, getTrailReviews } from "@/lib/data";
import { TrailMap } from "../../components/Topo";
import { Container, GhostButton, PrimaryButton, Star, Tag } from "../../components/ui";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/trails/[id]">) {
  const trail = await getTrail(Number((await params).id));
  return { title: trail?.name ?? "Trail" };
}

function Stat({ label, value, unit }: { label: string; value: string | number; unit?: string }) {
  return (
    <div className="flex-[1_1_140px] rounded-2xl border border-tb-border bg-tb-surface px-5 py-[18px]">
      <div className="text-[13px] text-tb-muted">{label}</div>
      <div className="mt-0.5 font-display text-[28px] font-semibold">{value} {unit && <span className="text-[15px] font-medium text-tb-muted">{unit}</span>}</div>
    </div>
  );
}

export default async function TrailPage({ params }: PageProps<"/trails/[id]">) {
  const { id } = await params;
  const trail = await getTrail(Number(id));
  if (!trail) notFound();

  const [park, reviews, wildlife] = await Promise.all([getPark(trail.parkId), getTrailReviews(trail.id), getSpeciesByIds(trail.speciesSeen)]);
  const permit = park?.permits[0];

  return (
    <>
      <Container className="pt-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm text-tb-muted">
          <Link href="/parks" className="hover:text-tb-text">Parks</Link><span>/</span>
          <Link href="/parks" className="hover:text-tb-text">{park?.name}</Link><span>/</span>
          <span className="text-tb-text">{trail.name}</span>
        </nav>
      </Container>

      <Container className="flex flex-wrap items-stretch gap-8 pb-8 pt-6">
        <div className="flex flex-[3_1_560px] flex-col justify-center gap-5">
          <div className="flex flex-wrap gap-2"><Tag>{trail.difficulty}</Tag><Tag>{trail.trailType}</Tag><Tag>{park?.name ?? ""}</Tag></div>
          <h1 className="font-display text-6xl font-bold leading-[1.05] tracking-tight">{trail.name}</h1>
          <div className="flex items-center gap-2 text-[17px] text-tb-textsoft">
            <Star size={18} /><span className="font-semibold">{trail.avgRating.toFixed(1)}</span>
            <span className="text-tb-muted">average from {trail.hikesLogged} hikes</span>
          </div>
          <p className="max-w-[600px] text-[17px] text-tb-muted">{trail.description}</p>
          <div className="mt-1.5 flex flex-wrap gap-3">
            <PrimaryButton href="/log">Log a hike on this trail</PrimaryButton>
            <GhostButton href="/trails">All trails</GhostButton>
          </div>
        </div>
        <div className="flex-[2_1_380px]">
          <TrailMap className="h-full" route={trail.route} start={trail.start} end={trail.end} topo={trail.topo} />
        </div>
      </Container>

      <Container className="flex flex-wrap gap-4 pb-10">
        <Stat label="Distance" value={trail.distanceMi} unit="mi" />
        <Stat label="Elevation" value={trail.elevation.toLocaleString()} unit="ft" />
        <Stat label="Est. time" value={trail.estTime} unit="hrs" />
        <Stat label="Hikes logged" value={trail.hikesLogged} />
      </Container>

      <Container className="flex flex-wrap items-start gap-8 pb-20">
        <div className="flex min-w-0 flex-[3_1_560px] flex-col gap-8">
          <section>
            <h2 className="mb-3.5 font-display text-[26px] tracking-tight">Access notes</h2>
            <div className="rounded-[18px] border border-tb-border bg-tb-surface px-6 py-5 text-tb-textsoft">{trail.accessNotes}</div>
          </section>
          <section>
            <h2 className="mb-3.5 font-display text-[26px] tracking-tight">Recent hikes</h2>
            <div className="overflow-hidden rounded-[18px] border border-tb-border bg-tb-surface">
              {reviews.map((r, i) => (
                <div key={`${r.username}-${r.date}-${i}`} className={`flex flex-col gap-2 px-6 py-5 ${i < reviews.length - 1 ? "border-b border-tb-soft" : ""}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 items-center justify-center rounded-full border border-tb-strong bg-tb-chip font-semibold uppercase text-tb-green">{r.username[0]}</span>
                      <div><div className="font-semibold">@{r.username}</div><div className="text-[13px] text-tb-muted">{r.date} · felt {r.felt}</div></div>
                    </div>
                    <span className="flex items-center gap-1.5 font-semibold"><Star />{r.rating}</span>
                  </div>
                  <p className="text-tb-textsoft">{r.text}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="flex min-w-0 flex-[2_1_320px] flex-col gap-5">
          <div className="flex flex-col gap-3.5 rounded-[18px] border border-tb-border bg-tb-surface px-6 py-5">
            <div className="font-display text-xl font-semibold">Surface conditions</div>
            <div className="flex flex-wrap gap-2">{trail.conditions.length ? trail.conditions.map((c) => <Tag key={c}>{c}</Tag>) : <span className="text-tb-muted">None on file</span>}</div>
          </div>
          <div className="flex flex-col gap-3.5 rounded-[18px] border border-tb-border bg-tb-surface px-6 py-5">
            <div className="font-display text-xl font-semibold">Park permit</div>
            {permit ? (
              <>
                <div><div className="font-semibold">{permit.name}</div><div className="text-sm text-tb-muted">Issued by {permit.issuingAgency}</div></div>
                <div className="flex items-center justify-between border-t border-tb-border pt-3.5">
                  <span className="text-tb-muted">Cost</span>
                  <span className="font-display text-[22px] font-semibold text-tb-green">${permit.cost.toFixed(2)}</span>
                </div>
              </>
            ) : <span className="text-tb-muted">No permit needed</span>}
          </div>
          <div className="flex flex-col gap-3.5 rounded-[18px] border border-tb-border bg-tb-surface px-6 py-5">
            <div className="font-display text-xl font-semibold">Wildlife seen here</div>
            {wildlife.length ? wildlife.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3">
                <div><div className="font-semibold">{s.commonName}</div><div className="text-[13px] italic text-tb-muted">{s.scientificName}</div></div>
                <Tag>{s.category}</Tag>
              </div>
            )) : <span className="text-tb-muted">No sightings yet</span>}
          </div>
        </aside>
      </Container>
    </>
  );
}
