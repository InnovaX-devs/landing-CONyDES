import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FotoSanity } from "@/components/ImagenSanity";
import { TextoEnriquecido } from "@/components/TextoEnriquecido";
import { buscarEje } from "@/lib/ejes";
import { formatoFecha } from "@/lib/fechas";
import { getActividad, getSlugsActividades } from "@/lib/queries";
import { urlFor } from "@/sanity/lib/image";

// Con Cache Components hay que devolver al menos un parámetro. Si todavía no hay
// actividades (o Sanity no está configurado) se usa uno de relleno que da 404.
// Las actividades publicadas después del build se generan en la primera visita
// y quedan cacheadas hasta que el webhook de Sanity invalide el tag "actividad".
const SIN_ACTIVIDADES = "__sin-actividades__";

export async function generateStaticParams() {
  const slugs = await getSlugsActividades();
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: SIN_ACTIVIDADES }];
}

export async function generateMetadata({ params }: PageProps<"/actividades/[slug]">): Promise<Metadata> {
  const actividad = await getActividad((await params).slug);
  if (!actividad) return {};
  const portada = actividad.portada?.asset
    ? urlFor(actividad.portada).width(1200).height(630).fit("crop").auto("format").url()
    : undefined;
  return {
    title: `${actividad.titulo} | CONyDES`,
    description: actividad.resumen,
    openGraph: {
      title: actividad.titulo,
      description: actividad.resumen,
      type: "article",
      ...(portada ? { images: [{ url: portada, width: 1200, height: 630 }] } : {}),
    },
  };
}

export default async function ActividadPage({ params }: PageProps<"/actividades/[slug]">) {
  const { slug } = await params;
  const actividad = slug === SIN_ACTIVIDADES ? null : await getActividad(slug);
  if (!actividad) notFound();

  const eje = buscarEje(actividad.eje);
  const fotos = actividad.fotos?.filter((f) => f.asset) ?? [];

  return (
    <main className="flex-1">
      <article className="mx-auto max-w-3xl px-6 pt-12 pb-20">
        <Link href="/actividades" className="text-sm font-semibold text-forest underline-offset-4 hover:underline">
          ← Todas las actividades
        </Link>

        <header className="mt-6">
          <p className="text-sm text-forest">
            <time dateTime={actividad.fecha}>{formatoFecha.format(new Date(actividad.fecha))}</time>
            {eje && (
              <>
                {" · "}
                <Link href={`/ejes/${eje.value}`} className="font-semibold underline-offset-4 hover:underline">
                  {eje.title}
                </Link>
              </>
            )}
          </p>
          <h1 className="mt-2 font-display text-4xl leading-tight font-bold text-forest sm:text-5xl">
            {actividad.titulo}
          </h1>
          {actividad.resumen && <p className="mt-4 text-lg text-foreground/80">{actividad.resumen}</p>}
        </header>

        {actividad.portada?.asset && (
          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-3xl">
            <FotoSanity
              imagen={actividad.portada}
              alt={actividad.titulo}
              ancho={1600}
              sizes="(min-width: 768px) 720px, 100vw"
              eager
            />
          </div>
        )}

        {actividad.descripcion?.length ? (
          <div className="mt-10">
            <TextoEnriquecido value={actividad.descripcion} />
          </div>
        ) : null}

        {fotos.length > 0 && (
          <section className="mt-12" aria-labelledby="fotos">
            <h2 id="fotos" className="font-display text-2xl font-bold text-forest">
              Fotos
            </h2>
            {/* Sin galería con JS: cada foto abre la imagen grande del CDN de Sanity. */}
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {fotos.map((f, i) => (
                <li key={f._key}>
                  <a
                    href={urlFor(f).width(2000).auto("format").url()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative block aspect-square overflow-hidden rounded-2xl"
                    aria-label={`Ver foto ${i + 1} en tamaño completo`}
                  >
                    <FotoSanity
                      imagen={f}
                      alt={`${actividad.titulo}, foto ${i + 1}`}
                      ancho={600}
                      sizes="(min-width: 640px) 240px, 50vw"
                      className="transition duration-300 hover:scale-105"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </main>
  );
}
