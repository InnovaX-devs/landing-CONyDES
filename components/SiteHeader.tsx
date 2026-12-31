import Image from "next/image";
import Link from "next/link";
import isotipo from "@/public/marca/isotipo.png";
import logoHorizontal from "@/public/marca/logo-horizontal.png";
import { MenuMovil } from "./MenuMovil";

export const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/#quienes", label: "La Fundación" },
  { href: "/#ejes", label: "Ejes de trabajo" },
  { href: "/#actividades", label: "Actividades" },
  { href: "/#aliados", label: "Aliados" },
  { href: "/#sumate", label: "Sumate" },
  { href: "/#contacto", label: "Contacto" },
];

export function SiteHeader() {
  return (
    <header className="relative z-20 border-b border-leaf/30 bg-background">
      <nav className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-4 text-sm font-medium">
        <Link href="/" className="mr-auto shrink-0" aria-label="Fundación CONyDES, inicio">
          {/* En celular solo el isotipo; el horizontal no entra junto al menú. */}
          <Image
            src={isotipo}
            alt="Fundación Conservación y Desarrollo (CONyDES)"
            className="h-9 w-auto sm:hidden"
            sizes="80px"
            loading="eager"
          />
          <Image
            src={logoHorizontal}
            alt="Fundación Conservación y Desarrollo (CONyDES)"
            className="hidden h-10 w-auto sm:block"
            sizes="230px"
            loading="eager"
          />
        </Link>

        <div className="hidden items-center gap-6 lg:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-foreground hover:text-forest">
              {l.label}
            </Link>
          ))}
        </div>

        <Link
          href="/donar"
          className="rounded-full bg-peach px-6 py-3 font-bold text-foreground transition hover:bg-peach/85"
        >
          Doná
        </Link>

        <MenuMovil links={LINKS} />
      </nav>
    </header>
  );
}
