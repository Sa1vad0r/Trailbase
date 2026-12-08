import { getHiker, getSpecies, getTrails } from "@/lib/data";
import { Container } from "../components/ui";
import LogHikeForm from "./LogHikeForm";

export const metadata = { title: "Log a hike" };
export const dynamic = "force-dynamic";

export default async function LogPage() {
  const [trails, species, hiker] = await Promise.all([getTrails(), getSpecies(), getHiker()]);
  return (
    <Container className="pb-20 pt-14">
      <div className="text-[13px] font-semibold uppercase tracking-[1.4px] text-tb-green">New hike</div>
      <h1 className="mb-2.5 mt-2 font-display text-5xl font-bold tracking-tight">Log a hike</h1>
      <p className="mb-8 max-w-[620px] text-[17px] text-tb-muted">Every hike needs at least one trail. Add the trails in the order you walked them.</p>
      <LogHikeForm trails={trails} species={species} hiker={hiker} />
    </Container>
  );
}
