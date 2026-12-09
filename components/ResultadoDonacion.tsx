"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

// Mensaje al volver de Mercado Pago. Mercado Pago agrega ?status=approved|pending|in_process|rejected|null.
// Es solo informativo: el registro de la donación lo hace el webhook (issue #7),
// porque estos parámetros los puede cambiar cualquiera en la barra de direcciones.
const MENSAJES = {
  aprobado: {
    titulo: "¡Gracias por tu donación!",
    texto: "Tu aporte ya está acreditado. Mercado Pago te va a mandar el comprobante por mail.",
  },
  pendiente: {
    titulo: "Tu donación está en proceso",
    texto:
      "Mercado Pago todavía está procesando el pago (por ejemplo, si elegiste pagar en efectivo). Cuando se acredite, te llega el comprobante por mail. ¡Gracias!",
  },
  rechazado: {
    titulo: "No se pudo completar el pago",
    texto: "Mercado Pago rechazó el pago y no se te cobró nada. Podés intentar de nuevo con otro medio de pago.",
  },
  sinCompletar: {
    titulo: "La donación no se completó",
    texto: "No se realizó ningún cobro. Si querés, podés volver a intentarlo.",
  },
};

function estado(status: string | null): keyof typeof MENSAJES {
  switch (status) {
    case "approved":
      return "aprobado";
    case "pending":
    case "in_process":
      return "pendiente";
    case "rejected":
      return "rechazado";
    default:
      return "sinCompletar";
  }
}

export function ResultadoDonacion() {
  const params = useSearchParams();
  // collection_status es el nombre viejo del mismo dato; se usa si falta status.
  const resultado = estado(params.get("status") ?? params.get("collection_status"));
  const { titulo, texto } = MENSAJES[resultado];
  const reintentar = resultado === "rechazado" || resultado === "sinCompletar";

  return (
    <>
      <h1 className="font-display text-4xl font-bold text-forest sm:text-5xl">{titulo}</h1>
      <p className="mt-6 text-lg leading-relaxed text-foreground/80">{texto}</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {reintentar && (
          <Link
            href="/donar"
            className="rounded-full bg-peach px-7 py-3 font-semibold text-foreground shadow-sm transition hover:bg-peach/85"
          >
            Volver a intentar
          </Link>
        )}
        <Link
          href={reintentar ? "/" : "/actividades"}
          className="rounded-full border-2 border-forest px-7 py-[10px] font-semibold text-forest transition hover:bg-forest/10"
        >
          {reintentar ? "Ir al inicio" : "Mirá lo que hacemos"}
        </Link>
      </div>
    </>
  );
}
