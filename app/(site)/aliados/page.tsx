import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { getAliados } from "@/lib/queries";
import { urlFor } from "@/sanity/lib/image";

export const metadata: Metadata = { title: "Aliados | CONyDES" };

export default function AliadosPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <h1 className="font-display text-4xl font-bold text-forest">Aliados</h1>
      <Suspense fallback={<p className="mt-8 text-foreground/70">Cargando aliados…</p>}>
        <ListaAliados />
      </Suspense>
    </main>
  );
}

async function ListaAliados() {
  const aliados = await getAliados();

  return (
    <>
      {aliados.length === 0 ? (
        <p className="mt-8 text-foreground/70">Todavía no hay aliados cargados.</p>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {aliados.map((a) => {
            const contenido = (
              <>
                {a.logo?.asset && (
                  <Image
                    src={urlFor(a.logo).width(400).height(240).fit("max").auto("format").url()}
                    alt={a.logo.alt ?? a.nombre}
                    width={400}
                    height={240}
                    className="mb-4 h-24 w-full object-contain"
                  />
                )}
                <h2 className="text-lg font-semibold">{a.nombre}</h2>
                {a.descripcion && <p className="mt-1 text-foreground/80">{a.descripcion}</p>}
              </>
            );
            return (
              <li key={a._id} className="rounded-2xl border border-leaf/20 bg-white p-5">
                {a.link ? (
                  <a href={a.link} target="_blank" rel="noopener noreferrer" className="block hover:opacity-80">
                    {contenido}
                  </a>
                ) : (
                  contenido
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
