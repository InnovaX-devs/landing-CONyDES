import type { Metadata } from "next";
import { Suspense } from "react";
import { TarjetaActividad } from "@/components/TarjetaActividad";
import { getActividades } from "@/lib/queries";

export const metadata: Metadata = { title: "Actividades | CONyDES" };

export default function ActividadesPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <h1 className="font-display text-4xl font-bold text-forest">Actividades y novedades</h1>
      <Suspense fallback={<p className="mt-8 text-foreground/70">Cargando actividades…</p>}>
        <ListaActividades />
      </Suspense>
    </main>
  );
}

async function ListaActividades() {
  const actividades = await getActividades();

  if (actividades.length === 0) {
    return <p className="mt-8 text-foreground/70">Todavía no hay actividades publicadas.</p>;
  }
  return (
    <ul className="mt-8 grid gap-6 sm:grid-cols-2">
      {actividades.map((a) => (
        <li key={a._id}>
          <TarjetaActividad actividad={a} />
        </li>
      ))}
    </ul>
  );
}
