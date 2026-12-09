import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";
import { Pendiente } from "@/components/Pendiente";
import { EJES } from "@/lib/ejes";
import { getConfiguracion } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Ejes de trabajo | CONyDES",
  description: "Investigación, educación ambiental y acción territorial: los tres ejes de trabajo de la Fundación CONyDES.",
};

export default function EjesPage() {
  return (
    <main className="flex-1">
      <EncabezadoPagina titulo="Ejes de trabajo">
        <p className="mt-6 text-lg leading-relaxed text-foreground/80">
          Nuestro trabajo se organiza en tres ejes que se complementan.
        </p>
      </EncabezadoPagina>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        {/* Mientras carga la configuración se muestran las tarjetas sin descripción. */}
        <Suspense fallback={<ListaEjes />}>
          <ListaEjesConfigurada />
        </Suspense>
      </section>
    </main>
  );
}

async function ListaEjesConfigurada() {
  const config = await getConfiguracion();
  return <ListaEjes descripciones={EJES.map((e) => config?.[e.campo])} />;
}

function ListaEjes({ descripciones = [] }: { descripciones?: (string | undefined)[] }) {
  return (
    <ol className="grid gap-6 md:grid-cols-3">
      {EJES.map((eje, i) => (
        <li key={eje.value}>
          <article className="flex h-full flex-col rounded-3xl border-t-4 border-peach bg-white p-8 shadow-sm">
            <span className="font-display text-4xl font-bold text-leaf" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-forest">{eje.title}</h2>
            <div className="mt-3 flex-1">
              {descripciones[i] ? (
                <p className="leading-relaxed whitespace-pre-line">{descripciones[i]}</p>
              ) : (
                <Pendiente campo={eje.title} seccion="Configuración general → Ejes de trabajo" />
              )}
            </div>
            <Link
              href={`/ejes/${eje.value}`}
              className="mt-6 font-semibold text-forest underline-offset-4 hover:underline"
            >
              Ver actividades de {eje.title.toLowerCase()} →
            </Link>
          </article>
        </li>
      ))}
    </ol>
  );
}
