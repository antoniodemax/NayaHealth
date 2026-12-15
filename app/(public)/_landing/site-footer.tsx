import Link from "next/link";
import type { ReactNode } from "react";
import { NimmiLogo } from "@/components/nimmi-logo";
import { HomeLink } from "@/components/home-link";
import { FOOTER_DOTS } from "./hero-art";

const WRAP = "mx-auto max-w-6xl px-4 sm:px-6";

const EXPLORE = [
  { href: "/#how", label: "How it works" },
  { href: "/#privacy", label: "Privacy" },
  { href: "/#roles", label: "Roles" },
  { href: "/data-protection", label: "Data protection policy" },
  { href: "/demo", label: "Try the demo" },
];

const FOOTER_LINK = "inline-flex min-h-11 items-center gap-1.5 text-white/85 hover:text-white hover:underline";

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-semibold tracking-wide uppercase">{title}</h3>
      <ul className="mt-2">{children}</ul>
    </div>
  );
}

export function SiteFooter() {
  return (
  <footer className="bg-brand-deep text-white [&_:focus-visible]:outline-white" style={FOOTER_DOTS}>
    <h2 className="sr-only">Site links</h2>
    <div className={`${WRAP} grid gap-8 py-12 md:grid-cols-[1.4fr_1fr_1fr]`}>
      <div>
        <HomeLink>
          <NimmiLogo onDark className="h-11" />
        </HomeLink>
        <p className="mt-4 max-w-[32ch] text-white/85">Every lab test tracked, from order to the patient&apos;s phone.</p>
      </div>
      <FooterColumn title="Explore">
        {EXPLORE.map((n) => (
          <li key={n.href}><Link href={n.href} className={FOOTER_LINK}>{n.label}</Link></li>
        ))}
      </FooterColumn>
      <FooterColumn title="For hospitals">
        <li><Link href="/#hospitals" className={FOOTER_LINK}>Request a pilot</Link></li>
      </FooterColumn>
    </div>
  </footer>
  );
}
