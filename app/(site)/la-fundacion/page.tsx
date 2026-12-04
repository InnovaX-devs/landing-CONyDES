import type { Metadata } from "next";
import { PortableText } from "next-sanity";
import { Suspense } from "react";
import { Mancha, TituloSeccion } from "@/components/Decoracion";
import { FotoSanity } from "@/components/ImagenSanity";
import { Pendiente } from "@/components/Pendiente";
import { getConfiguracion, getEquipo } from "@/lib/queries";
import type { Integrante } from "@/lib/types";

export const metadata: Metadata = {
  title: "La Fundación | CONyDES",
  description: "Quiénes somos, nuestra misión, visión, historia y el equipo de la Fundación CONyDES.",
};

export default function LaFundacionPage() {
  return (
    <main className="flex-1">
      <section className="relative isolate overflow-hidden px-6 pt-16 pb-12">
        <Mancha forma="a" color="leaf" className="-top-20 -left-20 -z-10 size-56 opacity-70" />
        <Mancha forma="b" color="peach" className="-top-16 -right-16 -z-10 size-48 opacity-70" />
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-display text-5xl font-bold text-forest">La Fundación</h1>
          <Suspense fallback={null}>
            <Presentacion />
          </Suspense>
        </div>
      </section>

      <Suspense fallback={<p className="px-6 py-12 text-center text-foreground/70">Cargando…</p>}>
        <MisionVisionHistoria />
      </Suspense>

      <section className="bg-leaf/10 px-6 py-20">
        <div className="mx-auto max-w-6xl space-y-10">
          <TituloSeccion id="equipo">Nuestro equipo</TituloSeccion>
          <Suspense fallback={<p className="text-center text-foreground/70">Cargando equipo…</p>}>
            <Equipo />
          </Suspense>
        </div>
      </section>
    </main>
  );
}

async function Presentacion() {
  const config = await getConfiguracion();
  return config?.presentacion ? (
    <p className="mt-6 text-lg leading-relaxed whitespace-pre-line">{config.presentacion}</p>
  ) : (
    <div className="mt-6">
      <Pendiente campo="Quiénes somos" />
    </div>
  );
}

async function MisionVisionHistoria() {
  const config = await getConfiguracion();
  const { mision, vision, historia, fotoFundacion } = config ?? {};
  const hayHistoria = Boolean(historia?.length);

  return (
    <>
      <section className="mx-auto grid max-w-5xl gap-6 px-6 pb-16 md:grid-cols-2">
        {[
          { titulo: "Misión", texto: mision },
          { titulo: "Visión", texto: vision },
        ].map(({ titulo, texto }) =>
          texto ? (
            <div key={titulo} className="rounded-3xl border-t-4 border-peach bg-white p-8 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-forest">{titulo}</h2>
              <p className="mt-3 leading-relaxed whitespace-pre-line">{texto}</p>
            </div>
          ) : (
            <Pendiente key={titulo} campo={`${titulo} (pestaña La Fundación)`} />
          ),
        )}
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-20">
        {hayHistoria ? (
          <div className={`grid items-start gap-10 ${fotoFundacion?.asset ? "md:grid-cols-2" : ""}`}>
            <div className={fotoFundacion?.asset ? "" : "mx-auto max-w-3xl"}>
              <h2 className="font-display text-3xl font-bold text-forest">Nuestra historia</h2>
              <div className="mt-4 space-y-4 leading-relaxed">
                <PortableText value={historia!} />
              </div>
            </div>
            {fotoFundacion?.asset && (
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
                <FotoSanity
                  imagen={fotoFundacion}
                  alt="Fundación CONyDES"
                  ancho={1200}
                  sizes="(min-width: 768px) 50vw, 100vw"
                />
              </div>
            )}
          </div>
        ) : (
          <Pendiente campo="Nuestra historia (pestaña La Fundación)" />
        )}
      </section>
    </>
  );
}

async function Equipo() {
  const equipo = await getEquipo();
  if (equipo.length === 0) {
    return <Pendiente campo="los integrantes" seccion="Equipo" />;
  }
  return (
    <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {equipo.map((p) => (
        <li key={p._id}>
          <TarjetaIntegrante persona={p} />
        </li>
      ))}
    </ul>
  );
}

function TarjetaIntegrante({ persona: p }: { persona: Integrante }) {
  const iniciales = p.nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();

  return (
    <article className="flex h-full flex-col items-center rounded-3xl bg-white p-6 text-center shadow-sm">
      <div className="relative size-32 overflow-hidden rounded-full bg-leaf/20 ring-4 ring-peach/60">
        {p.foto?.asset ? (
          <FotoSanity imagen={p.foto} alt={p.nombre} ancho={400} sizes="128px" />
        ) : (
          <span className="flex size-full items-center justify-center font-display text-4xl font-bold text-forest">
            {iniciales}
          </span>
        )}
      </div>
      <h3 className="mt-4 text-lg font-semibold">{p.nombre}</h3>
      {p.rol && <p className="text-sm font-medium text-forest">{p.rol}</p>}
      {p.bio && <p className="mt-3 text-sm leading-relaxed text-foreground/80">{p.bio}</p>}
    </article>
  );
}
