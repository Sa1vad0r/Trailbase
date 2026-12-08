import type { JSX } from "react";
import Link from "next/link";
import Image from "next/image";
import NavMenu from "./NavMenu";
import NavButton from "./NavBarTButton";

export default function NavBar(): JSX.Element {
  return (
    <header className="w-full border-b border-tb-soft bg-tb-bg">
      <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center gap-x-8 gap-y-3 px-8 py-4">
        <Link href="/" className="group flex items-center gap-2.5">
          <Image width={28} height={28} src="/trailbase/logo-mark.svg" alt="" priority />
          <span className="font-display text-[22px] font-bold tracking-tight text-tb-text">
            Trail<span className="text-tb-green">Base</span>
          </span>
        </Link>
        <nav className="flex flex-wrap gap-x-7 gap-y-2">
          <NavButton href="/parks">Explore</NavButton>
          <NavButton href="/parks">Parks</NavButton>
          <NavButton href="/trails">Trails</NavButton>
          <NavButton href="/wildlife">Wildlife</NavButton>
        </nav>
        <Link href="/log" className="ml-auto rounded-full bg-tb-green px-[18px] py-2.5 text-sm font-semibold text-tb-ongreen transition-colors hover:bg-tb-greenhover">
          Log a hike
        </Link>
        <NavMenu />
      </div>
    </header>
  );
}
