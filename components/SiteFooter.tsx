import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { getConfiguracion } from "@/lib/queries";
import logo from "@/public/marca/logo.png";
import { LINKS } from "./SiteHeader";

// Pegar acá la dirección de la web de Innovax.
const INNOVAX_URL: string = "https://www.innovax-team.com/";

export function SiteFooter() {
  return (
    <footer id="contacto" className="border-t border-leaf/30 bg-forest text-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:grid-cols-3">
        {/* El logo es durazno y verde: va sobre un recuadro crema para que no pierda contraste. */}
        <Link href="/" className="w-fit self-start rounded-2xl bg-background p-4" aria-label="Inicio">
          <Image src={logo} alt="Fundación Conservación y Desarrollo (CONyDES)" className="h-20 w-auto" sizes="140px" />
        </Link>

        <nav aria-label="Secciones">
          <ul className="space-y-2">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/donar" className="font-semibold text-peach hover:underline">
                Doná
              </Link>
            </li>
          </ul>
        </nav>

        <Suspense fallback={null}>
          <DatosContacto />
        </Suspense>
      </div>
      <p className="border-t border-background/15 py-4 text-center text-xs text-background/70">
        Fundación Conservación y Desarrollo · Río Cuarto, Córdoba
        <span className="mt-1 block">
          Desarrollado por{" "}
          {INNOVAX_URL ? (
            <a href={INNOVAX_URL} target="_blank" rel="noopener noreferrer" className="font-semibold underline">Innovax</a>
          ) : (
            "Innovax"
          )}
        </span>
      </p>
    </footer>
  );
}

async function DatosContacto() {
  const config = await getConfiguracion();
  if (!config?.email && !config?.instagram) return null;
  return (
    <ul className="space-y-2">
      {config.email && (
        <li>
          <a href={`mailto:${config.email}`} className="hover:underline">
            {config.email}
          </a>
        </li>
      )}
      {config.instagram && (
        <li>
          <a href={config.instagram} target="_blank" rel="noopener noreferrer" className="hover:underline">
            Instagram
          </a>
        </li>
      )}
    </ul>
  );
}
