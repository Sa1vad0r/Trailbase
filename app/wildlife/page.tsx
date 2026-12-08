import { getSpecies } from "@/lib/data";
import { Container, SpeciesTags } from "../components/ui";

export const metadata = { title: "Wildlife" };
export const dynamic = "force-dynamic";

export default async function WildlifePage() {
  const species = await getSpecies();
  return (
    <Container className="pb-20 pt-14">
      <div className="text-[13px] font-semibold uppercase tracking-[1.4px] text-tb-green">Wildlife</div>
      <h1 className="mb-3 mt-2 font-display text-5xl font-bold tracking-tight">Species catalog</h1>
      <p className="mb-8 max-w-[620px] text-[17px] text-tb-muted">Every sighting links to one species here. A species can be in the catalog before anyone has spotted it.</p>
      <div className="flex flex-wrap gap-5">
        {species.map((s) => (
          <div key={s.id} className="flex flex-[1_1_340px] flex-col gap-3 rounded-[18px] border border-tb-border bg-tb-surface p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><div className="font-display text-xl font-semibold">{s.commonName}</div><div className="text-sm italic text-tb-muted">{s.scientificName}</div></div>
              <SpeciesTags s={s} />
            </div>
            <div className="text-sm text-tb-textsoft"><span className="text-tb-muted">Habitat: </span>{s.habitat}</div>
            <p className="text-sm text-tb-textsoft">{s.behavior}</p>
          </div>
        ))}
      </div>
    </Container>
  );
}
