"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/inventory", label: "Inventory" },
  { href: "/events", label: "Events" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Register" },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="nav" aria-label="Main navigation">
      {links.map((link) => {
        const isActive = pathname === link.href;
        const className = isActive ? "nav-link active" : "nav-link";

        return (
          <Link key={link.href} href={link.href} className={className} aria-current={isActive ? "page" : undefined}>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
