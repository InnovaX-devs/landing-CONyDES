import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";
import { Pendiente } from "@/components/Pendiente";
import { getAliados } from "@/lib/queries";
import type { Aliado } from "@/lib/types";
import { urlFor } from "@/sanity/lib/image";

export const metadata: Metadata = {
  title: "Aliados | CONyDES",
  description: "Instituciones, organizaciones y empresas que acompañan el trabajo de la Fundación CONyDES.",
};

export default function AliadosPage() {
  return (
    <main className="flex-1">
      <EncabezadoPagina titulo="Aliados">
        <p className="mt-6 text-lg leading-relaxed text-foreground/80">
          Instituciones y organizaciones que trabajan junto a nosotros.
        </p>
      </EncabezadoPagina>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <Suspense fallback={<p className="text-center text-foreground/70">Cargando aliados…</p>}>
          <ListaAliados />
        </Suspense>
      </section>

      <section className="bg-leaf/10 px-6 py-16 text-center">
        <h2 className="font-display text-2xl font-bold text-forest sm:text-3xl">¿Querés sumarte como aliado?</h2>
        <p className="mx-auto mt-3 max-w-xl text-foreground/80">
          Si tu institución u organización quiere trabajar con nosotros, escribinos.
        </p>
        <Link
          href="/contacto"
          className="mt-6 inline-block rounded-full bg-forest px-7 py-3 font-semibold text-white transition hover:bg-forest/90"
        >
          Contactanos
        </Link>
      </section>
    </main>
  );
}

async function ListaAliados() {
  const aliados = await getAliados();

  if (aliados.length === 0) {
    return <Pendiente campo="los aliados" seccion="Aliado" />;
  }
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {aliados.map((a) => (
        <li key={a._id}>
          <TarjetaAliado aliado={a} />
        </li>
      ))}
    </ul>
  );
}

function TarjetaAliado({ aliado: a }: { aliado: Aliado }) {
  const contenido = (
    <>
      <div className="flex h-28 items-center justify-center">
        {a.logo?.asset ? (
          <Image
            src={urlFor(a.logo).width(400).height(240).fit("max").auto("format").url()}
            alt={a.logo.alt ?? a.nombre}
            width={400}
            height={240}
            className="h-24 w-full object-contain"
          />
        ) : (
          <span className="font-display text-2xl font-bold text-forest">{a.nombre}</span>
        )}
      </div>
      <h2 className="mt-4 text-lg font-semibold">{a.nombre}</h2>
      {a.descripcion && <p className="mt-1 text-sm leading-relaxed text-foreground/80">{a.descripcion}</p>}
      {a.link && <p className="mt-3 text-sm font-semibold text-forest group-hover:underline">Visitar sitio →</p>}
    </>
  );

  const clases = "flex h-full flex-col rounded-3xl bg-white p-6 text-center shadow-sm";

  return a.link ? (
    <a href={a.link} target="_blank" rel="noopener noreferrer" className={`group ${clases} transition hover:shadow-md`}>
      {contenido}
    </a>
  ) : (
    <div className={clases}>{contenido}</div>
  );
}
