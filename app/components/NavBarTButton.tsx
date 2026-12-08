import type { JSX } from "react";
import Link from "next/link";

type Props = { href: string; children: React.ReactNode };

export default function NavButton({ children, href }: Props): JSX.Element {
  return (
    <Link href={href} className="font-medium text-tb-muted transition-colors hover:text-tb-text">
      {children}
    </Link>
  );
}
