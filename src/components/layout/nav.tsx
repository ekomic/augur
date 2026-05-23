"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/dashboard", label: "DASHBOARD" },
  { href: "/signals", label: "SIGNALS" },
  { href: "/oracle", label: "ORACLE" },
  { href: "/analytics", label: "ANALYTICS" },
  { href: "/configure", label: "CONFIGURE" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-14 bg-void/90 backdrop-blur-md border-b border-iron flex items-center px-6 gap-8">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-3 shrink-0">
        <Image src="/augurlogo.jpg" alt="AUGUR" width={28} height={28} className="rounded" />
        <span className="font-cinzel font-bold text-gold text-sm tracking-widest">AUGUR</span>
      </Link>

      {/* Links */}
      <div className="flex items-center gap-1 ml-4">
        {NAV_LINKS.map((link) => {
          const active = pathname === link.href || pathname.startsWith(link.href + "/");
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3 py-1.5 text-xs font-mono tracking-widest transition-colors rounded ${
                active
                  ? "text-gold bg-gold/10 border border-gold/20"
                  : "text-ash hover:text-parchment hover:bg-iron/50"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-prophecy status-dot" />
          <span className="text-xs font-mono text-ash">AGENT ACTIVE</span>
        </div>
        <div className="h-4 w-px bg-iron" />
        <div className="text-xs font-mono text-ash">
          <span className="text-parchment font-semibold">2,847.50</span>
          <span className="text-ash ml-1">USDC</span>
        </div>
        <div className="px-3 py-1 bg-gold/10 border border-gold/30 rounded text-xs font-mono text-gold">
          DEMO MODE
        </div>
      </div>
    </nav>
  );
}
