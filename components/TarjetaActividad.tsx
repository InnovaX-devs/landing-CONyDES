import Link from "next/link";
import { formatoFecha } from "@/lib/fechas";
import { nombreEje } from "@/lib/ejes";
import type { Actividad } from "@/lib/types";
import { FotoSanity } from "./ImagenSanity";

export function TarjetaActividad({ actividad: a }: { actividad: Actividad }) {
  const contenido = (
    <>
      {a.portada?.asset && (
        <div className="relative h-52 overflow-hidden">
          <FotoSanity
            imagen={a.portada}
            alt={a.titulo}
            ancho={800}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="transition duration-300 group-hover:scale-105"
          />
        </div>
      )}
      <div className="space-y-2 p-5">
        <p className="text-sm text-forest">
          {formatoFecha.format(new Date(a.fecha))}
          {nombreEje(a.eje) && ` · ${nombreEje(a.eje)}`}
        </p>
        <h3 className="text-xl font-semibold group-hover:text-forest">{a.titulo}</h3>
        {a.resumen && <p className="text-foreground/80">{a.resumen}</p>}
      </div>
    </>
  );

  const clases = "group block h-full overflow-hidden rounded-2xl border border-leaf/25 bg-white";

  // Las consultas solo traen actividades con slug, pero el tipo lo deja opcional.
  return a.slug ? (
    <Link href={`/actividades/${a.slug}`} className={`${clases} transition hover:shadow-md`}>
      <article>{contenido}</article>
    </Link>
  ) : (
    <article className={clases}>{contenido}</article>
  );
}
