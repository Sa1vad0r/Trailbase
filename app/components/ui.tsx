import Link from "next/link";
import type { ReactNode } from "react";
import type { Park, Species } from "@/lib/data";
import { Topo } from "./Topo";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1200px] px-8 ${className}`}>{children}</div>;
}

export function Star({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#3FE08A" aria-hidden="true">
      <path d="M12 2l3 7 7 .6-5.3 4.6 1.6 7.3L12 17.8 5.7 21.5l1.6-7.3L2 9.6 9 9z" />
    </svg>
  );
}

export function Rating({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-1.5 font-semibold">
      <Star />
      {value.toFixed(1)}
    </span>
  );
}

const TAG: Record<string, string> = {
  neutral: "bg-tb-chip border-tb-strong text-tb-textsoft",
  warn: "bg-tb-warn-bg border-tb-warn-border text-tb-warn-text",
  danger: "bg-tb-danger-bg border-tb-danger-border text-tb-danger-text",
};
export function Tag({ children, variant = "neutral" }: { children: ReactNode; variant?: "neutral" | "warn" | "danger" }) {
  return <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${TAG[variant]}`}>{children}</span>;
}

export function SpeciesTags({ s }: { s: Species }) {
  return (
    <div className="flex gap-1.5">
      {s.dangerous && <Tag variant="warn">Dangerous</Tag>}
      {s.endangered && <Tag variant="danger">Endangered</Tag>}
      <Tag>{s.category}</Tag>
    </div>
  );
}

export function StatCard({ label, value, unit }: { label: string; value: string | number; unit?: string }) {
  return (
    <div className="flex-[1_1_200px] rounded-2xl border border-tb-border bg-tb-surface p-5">
      <div className="text-[13px] text-tb-muted">{label}</div>
      <div className="mt-1 font-display text-4xl font-semibold">
        {value} {unit && <span className="text-lg font-medium text-tb-muted">{unit}</span>}
      </div>
    </div>
  );
}

export function SectionHeading({ title, href, linkText }: { title: string; href?: string; linkText?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
      <h2 className="font-display text-3xl tracking-tight">{title}</h2>
      {href && (
        <Link href={href} className="font-medium text-tb-green hover:text-tb-greenhover">
          {linkText}
        </Link>
      )}
    </div>
  );
}

export function PrimaryButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-block rounded-full bg-tb-green px-6 py-3.5 text-center font-semibold text-tb-ongreen transition-colors hover:bg-tb-greenhover">
      {children}
    </Link>
  );
}

export function GhostButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-block rounded-full border border-tb-strong px-6 py-3.5 text-center font-semibold transition-colors hover:border-tb-green hover:text-tb-green">
      {children}
    </Link>
  );
}

/** Park card: topo art, name, rating, location, permit badge. Links to the park's first trail. */
export function ParkCard({ park, firstTrailId = 1, artHeight = 170 }: { park: Park; firstTrailId?: number; artHeight?: number }) {
  return (
    <Link href={`/trails/${firstTrailId}`} className="flex flex-[1_1_300px] flex-col overflow-hidden rounded-[18px] border border-tb-border bg-tb-surface transition-colors hover:border-tb-green">
      <div className="relative bg-tb-surface2" style={{ height: artHeight }}>
        <Topo cx={park.topo.cx} cy={park.topo.cy} rot={park.topo.rot} />
      </div>
      <div className="flex flex-col gap-2 p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="font-display text-xl font-semibold">{park.name}</div>
          <Rating value={park.avgRating} />
        </div>
        <div className="text-sm text-tb-muted">
          {park.city}, {park.state} · {park.trailCount} trails
        </div>
        <div className="mt-1.5">
          <Tag>{park.permits.length > 0 ? "Permit required" : "No permit needed"}</Tag>
        </div>
      </div>
    </Link>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto border-t border-tb-soft">
      <Container className="flex flex-wrap justify-between gap-3 py-8 text-sm text-tb-muted">
        <div>TrailBase · Built by Tres y Medio Hombres</div>
        <div className="flex gap-6">
          <Link href="/parks" className="hover:text-tb-text">Explore</Link>
          <Link href="/log" className="hover:text-tb-text">Log a hike</Link>
          <Link href="/profile" className="hover:text-tb-text">Profile</Link>
        </div>
      </Container>
    </footer>
  );
}
