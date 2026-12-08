import { getParks, getTrails } from "@/lib/data";
import ParksExplorer from "./ParksExplorer";
import { Container } from "../components/ui";

export const metadata = { title: "Explore parks" };
export const dynamic = "force-dynamic";

export default async function ParksPage({ searchParams }: PageProps<"/parks">) {
  const q = (await searchParams).q;
  const [parks, trails] = await Promise.all([getParks(), getTrails()]);

  // Precompute per-park facets for the client-side filters.
  const items = parks.map((p) => {
    const t = trails.filter((x) => x.parkId === p.id);
    return {
      park: p,
      firstTrailId: t[0]?.id ?? 1,
      difficulties: [...new Set(t.map((x) => x.difficulty))],
      types: [...new Set(t.map((x) => x.trailType))],
      surfaces: [...new Set(t.flatMap((x) => x.conditions))],
    };
  });

  return (
    <Container className="pb-20 pt-14">
      <div className="text-[13px] font-semibold uppercase tracking-[1.4px] text-tb-green">Explore</div>
      <h1 className="mb-3 mt-2 font-display text-5xl font-bold tracking-tight">Find your next park</h1>
      <p className="mb-7 max-w-[620px] text-[17px] text-tb-muted">Every park here has at least one mapped trail. Ratings are averaged from real hikes logged by the community.</p>
      <ParksExplorer items={items} initialQuery={typeof q === "string" ? q : ""} />
    </Container>
  );
}
