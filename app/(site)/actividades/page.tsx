import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";
import { TarjetaActividad } from "@/components/TarjetaActividad";
import { EJES } from "@/lib/ejes";
import { getActividades } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Actividades y novedades | CONyDES",
  description: "Actividades, salidas a territorio, talleres y novedades de la Fundación CONyDES.",
};

export default function ActividadesPage() {
  return (
    <main className="flex-1">
      <EncabezadoPagina titulo="Actividades y novedades">
        <p className="mt-6 text-lg leading-relaxed text-foreground/80">
          Lo que venimos haciendo en territorio, en las aulas y en el laboratorio.
        </p>
        {/* Filtro por eje con links a páginas estáticas (no usa searchParams,
            así la página no se renderiza en cada visita). */}
        <nav aria-label="Actividades por eje" className="mt-8 flex flex-wrap justify-center gap-3">
          {EJES.map((e) => (
            <Link
              key={e.value}
              href={`/ejes/${e.value}`}
              className="rounded-full border-2 border-forest px-4 py-1.5 text-sm font-semibold text-forest transition hover:bg-forest/10"
            >
              {e.title}
            </Link>
          ))}
        </nav>
      </EncabezadoPagina>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <Suspense fallback={<p className="text-center text-foreground/70">Cargando actividades…</p>}>
          <ListaActividades />
        </Suspense>
      </section>
    </main>
  );
}

async function ListaActividades() {
  const actividades = await getActividades();

  if (actividades.length === 0) {
    return <p className="text-center text-foreground/70">Todavía no hay actividades publicadas.</p>;
  }
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {actividades.map((a) => (
        <li key={a._id}>
          <TarjetaActividad actividad={a} />
        </li>
      ))}
    </ul>
  );
}
