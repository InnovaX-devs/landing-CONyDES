"use client";

import Link from "next/link";
import { useRef } from "react";

// Menú para celular hecho con <details>: funciona aunque no cargue JavaScript.
// El JS solo lo cierra al elegir una opción (la navegación no recarga la página).
// No usa usePathname a propósito: con Cache Components puede obligar a envolverlo
// en <Suspense> en rutas dinámicas como el detalle de una actividad.
export function MenuMovil({ links }: { links: { href: string; label: string }[] }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const cerrar = () => ref.current?.removeAttribute("open");

  return (
    <details ref={ref} className="group lg:hidden">
      <summary
        className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full text-forest hover:bg-leaf/15 [&::-webkit-details-marker]:hidden"
        aria-label="Abrir menú"
      >
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" className="group-open:hidden" />
            <path d="M6 6l12 12M18 6L6 18" className="hidden group-open:block" />
          </g>
        </svg>
      </summary>
      <div className="absolute inset-x-0 top-full border-b border-leaf/30 bg-background px-6 pb-4 shadow-sm">
        <ul className="flex flex-col">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={cerrar}
                className="block border-b border-leaf/15 py-3 text-base text-foreground hover:text-forest"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
