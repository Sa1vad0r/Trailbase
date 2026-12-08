"use client";

import type { JSX } from "react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const OPTIONS = [
  { label: "Profile", href: "/profile" },
  { label: "Log a hike", href: "/log" },
  { label: "My wildlife", href: "/wildlife" },
];

export default function NavMenu(): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside the menu.
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label="Account menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((o) => !o)}
        className="flex size-10 items-center justify-center rounded-full border border-tb-strong bg-tb-chip font-display text-lg font-semibold text-tb-green transition-colors hover:bg-tb-green hover:text-tb-ongreen"
      >
        S
      </button>
      {isOpen && (
        <div className="absolute right-0 z-50 mt-3 w-48 overflow-hidden rounded-xl border border-tb-border bg-tb-surface shadow-lg">
          {OPTIONS.map((o) => (
            <Link key={o.href} href={o.href} onClick={() => setIsOpen(false)} className="block px-4 py-3 text-sm text-tb-textsoft hover:bg-tb-chip hover:text-tb-text">
              {o.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
