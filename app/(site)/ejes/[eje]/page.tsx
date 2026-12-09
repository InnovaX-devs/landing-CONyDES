import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";
import { Pendiente } from "@/components/Pendiente";
import { TarjetaActividad } from "@/components/TarjetaActividad";
import { buscarEje, EJES, type Eje } from "@/lib/ejes";
import { getActividadesPorEje, getConfiguracion } from "@/lib/queries";

// Los ejes son fijos: se generan las tres páginas en el build. Cualquier otra
// dirección da 404 por el notFound() de abajo (con Cache Components no se puede
// usar dynamicParams = false).
export function generateStaticParams() {
  return EJES.map((e) => ({ eje: e.value }));
}

export async function generateMetadata({ params }: PageProps<"/ejes/[eje]">): Promise<Metadata> {
  const eje = buscarEje((await params).eje);
  return eje ? { title: `${eje.title} | CONyDES` } : {};
}

export default async function EjePage({ params }: PageProps<"/ejes/[eje]">) {
  const eje = buscarEje((await params).eje);
  if (!eje) notFound();

  return (
    <main className="flex-1">
      <EncabezadoPagina
        titulo={eje.title}
        antetitulo={
          <Link href="/ejes" className="underline-offset-4 hover:underline">
            ← Ejes de trabajo
          </Link>
        }
      >
        <Suspense fallback={null}>
          <Descripcion eje={eje} />
        </Suspense>
      </EncabezadoPagina>

      <section className="bg-leaf/10 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-3xl font-bold text-forest">Actividades</h2>
          <Suspense fallback={<p className="mt-8 text-foreground/70">Cargando actividades…</p>}>
            <Actividades eje={eje} />
          </Suspense>
        </div>
      </section>

      <nav aria-label="Otros ejes" className="mx-auto flex max-w-6xl flex-wrap justify-center gap-3 px-6 py-12">
        {EJES.filter((e) => e.value !== eje.value).map((e) => (
          <Link
            key={e.value}
            href={`/ejes/${e.value}`}
            className="rounded-full border-2 border-forest px-5 py-2 font-semibold text-forest transition hover:bg-forest/10"
          >
            {e.title}
          </Link>
        ))}
      </nav>
    </main>
  );
}

async function Descripcion({ eje }: { eje: Eje }) {
  const texto = (await getConfiguracion())?.[eje.campo];
  return texto ? (
    <p className="mt-6 text-lg leading-relaxed whitespace-pre-line">{texto}</p>
  ) : (
    <div className="mt-6">
      <Pendiente campo={eje.title} seccion="Configuración general → Ejes de trabajo" />
    </div>
  );
}

async function Actividades({ eje }: { eje: Eje }) {
  const actividades = await getActividadesPorEje(eje.value);
  if (actividades.length === 0) {
    return <p className="mt-8 text-foreground/70">Todavía no hay actividades publicadas en este eje.</p>;
  }
  return (
    <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {actividades.map((a) => (
        <li key={a._id}>
          <TarjetaActividad actividad={a} />
        </li>
      ))}
    </ul>
  );
}
