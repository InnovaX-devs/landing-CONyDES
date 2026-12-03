import Link from "next/link";

const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/actividades", label: "Actividades" },
  { href: "/aliados", label: "Aliados" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-leaf/20">
      <nav className="mx-auto flex max-w-5xl items-center gap-6 px-6 py-4 text-sm font-medium">
        <span className="mr-auto text-base font-semibold text-leaf">CONyDES</span>
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="text-navy hover:text-leaf">
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
