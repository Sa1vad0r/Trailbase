import Link from "next/link";
import { getParks, getTrails } from "@/lib/data";
import { Container, Rating, Tag } from "../components/ui";
import { RouteArt } from "../components/Topo";

export const metadata = { title: "Trails" };
export const dynamic = "force-dynamic";

export default async function TrailsPage() {
  const [trails, parks] = await Promise.all([getTrails(), getParks()]);
  return (
    <Container className="pb-20 pt-14">
      <div className="text-[13px] font-semibold uppercase tracking-[1.4px] text-tb-green">Trails</div>
      <h1 className="mb-8 mt-2 font-display text-5xl font-bold tracking-tight">All mapped trails</h1>
      <div className="flex flex-wrap gap-5">
        {trails.map((t) => (
          <Link key={t.id} href={`/trails/${t.id}`} className="flex flex-[1_1_300px] flex-col overflow-hidden rounded-[18px] border border-tb-border bg-tb-surface transition-colors hover:border-tb-green">
            <div className="relative h-44 bg-tb-surface2"><RouteArt route={t.route} start={t.start} end={t.end} topo={t.topo} /></div>
            <div className="flex flex-col gap-2 p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="font-display text-xl font-semibold">{t.name}</div>
                <Rating value={t.avgRating} />
              </div>
              <div className="text-sm text-tb-muted">{parks.find((p) => p.id === t.parkId)?.name} · {t.distanceMi} mi</div>
              <div className="mt-1.5 flex gap-2"><Tag>{t.difficulty}</Tag><Tag>{t.trailType}</Tag></div>
            </div>
          </Link>
        ))}
      </div>
    </Container>
  );
}
