import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { getActividades } from "@/lib/queries";
import { nombreEje } from "@/lib/ejes";
import { urlFor } from "@/sanity/lib/image";

export const metadata: Metadata = { title: "Actividades | CONyDES" };

// La fecha viene como AAAA-MM-DD: se formatea en UTC para que no se corra un día.
const formatoFecha = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default function ActividadesPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <h1 className="text-3xl font-semibold text-leaf">Actividades y novedades</h1>
      <Suspense fallback={<p className="mt-8 text-foreground/70">Cargando actividades…</p>}>
        <ListaActividades />
      </Suspense>
    </main>
  );
}

async function ListaActividades() {
  const actividades = await getActividades();

  return (
    <>
      {actividades.length === 0 ? (
        <p className="mt-8 text-foreground/70">Todavía no hay actividades publicadas.</p>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2">
          {actividades.map((a) => (
            <li key={a._id} className="overflow-hidden rounded-2xl border border-leaf/20 bg-white">
              {a.portada?.asset && (
                <Image
                  src={urlFor(a.portada).width(800).height(500).auto("format").url()}
                  alt={a.portada.alt ?? a.titulo}
                  width={800}
                  height={500}
                  className="h-52 w-full object-cover"
                />
              )}
              <div className="space-y-2 p-5">
                <p className="text-sm text-navy">
                  {formatoFecha.format(new Date(a.fecha))}
                  {nombreEje(a.eje) && ` · ${nombreEje(a.eje)}`}
                </p>
                <h2 className="text-xl font-semibold">{a.titulo}</h2>
                {a.resumen && <p className="text-foreground/80">{a.resumen}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
