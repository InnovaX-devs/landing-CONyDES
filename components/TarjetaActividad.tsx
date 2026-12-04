import { nombreEje } from "@/lib/ejes";
import type { Actividad } from "@/lib/types";
import { FotoSanity } from "./ImagenSanity";

// La fecha viene como AAAA-MM-DD: se formatea en UTC para que no se corra un día.
const formatoFecha = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function TarjetaActividad({ actividad: a }: { actividad: Actividad }) {
  return (
    <article className="h-full overflow-hidden rounded-2xl border border-leaf/25 bg-white">
      {a.portada?.asset && (
        <div className="relative h-52">
          <FotoSanity imagen={a.portada} alt={a.titulo} ancho={800} sizes="(min-width: 640px) 50vw, 100vw" />
        </div>
      )}
      <div className="space-y-2 p-5">
        <p className="text-sm text-forest">
          {formatoFecha.format(new Date(a.fecha))}
          {nombreEje(a.eje) && ` · ${nombreEje(a.eje)}`}
        </p>
        <h3 className="text-xl font-semibold">{a.titulo}</h3>
        {a.resumen && <p className="text-foreground/80">{a.resumen}</p>}
      </div>
    </article>
  );
}
