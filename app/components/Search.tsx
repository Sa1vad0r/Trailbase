"use client";

import type { JSX } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  /** Live mode: called on every keystroke (used by the Explore filters). */
  querryAction?: (querry: string) => void;
  /** Submit mode (no querryAction): goes to /parks?q=... */
  placeholder?: string;
  initial?: string;
  withButton?: boolean;
  className?: string;
};

export default function Search({ querryAction, placeholder = "Search parks, trails or species", initial = "", withButton = false, className = "" }: Props): JSX.Element {
  const router = useRouter();
  const [value, setValue] = useState(initial);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (!querryAction) router.push(`/parks?q=${encodeURIComponent(value.trim())}`);
      }}
      className={`flex items-center gap-3 rounded-full border border-tb-border bg-tb-surface pl-5 ${withButton ? "py-1.5 pr-1.5" : "pr-5"} focus-within:border-tb-green ${className}`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#98A89E" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-4-4" />
      </svg>
      <label htmlFor="tb-search" className="sr-only">{placeholder}</label>
      <input
        id="tb-search"
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          setValue(e.target.value);
          querryAction?.(e.target.value);
        }}
        className="min-w-0 flex-1 bg-transparent py-3 text-base text-tb-text outline-none placeholder:text-tb-muted"
      />
      {withButton && (
        <button type="submit" className="rounded-full bg-tb-green px-6 py-3 font-semibold text-tb-ongreen transition-colors hover:bg-tb-greenhover">
          Search
        </button>
      )}
    </form>
  );
}
