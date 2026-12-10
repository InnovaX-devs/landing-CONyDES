"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { formatoPesos } from "@/lib/donaciones";

// Mensaje al volver de Mercado Pago. Es solo informativo: el registro de la donación lo hace
// el webhook (issue #7), porque estos parámetros los puede cambiar cualquiera en la barra de direcciones.
// - Única: Mercado Pago agrega ?status=approved|pending|in_process|rejected|null.
// - Mensual: vuelve con ?tipo=mensual&preapproval_id=<id>, sin estado; se consulta en /api/donar/suscripcion.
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
  consultando: {
    titulo: "Estamos confirmando tu donación…",
    texto: "Un momento, estamos consultando a Mercado Pago.",
  },
  mensualActiva: {
    titulo: "¡Gracias por sumarte todos los meses!",
    texto:
      "Tu donación mensual quedó activa. Mercado Pago te va a cobrar el mismo monto cada mes y mandarte el comprobante por mail. Podés pausarla o cancelarla cuando quieras desde tu cuenta de Mercado Pago (Perfil → Suscripciones).",
  },
  mensualPendiente: {
    titulo: "Tu donación mensual todavía no está confirmada",
    texto:
      "Si ya cargaste la tarjeta, Mercado Pago la confirma en unos minutos y te avisa por mail. Si saliste antes de terminar, no se te cobró nada y podés volver a intentarlo.",
  },
  mensualInactiva: {
    titulo: "La donación mensual no está activa",
    texto:
      "La suscripción está pausada o cancelada, así que no se te va a cobrar. Si fue un error, podés empezar una nueva cuando quieras.",
  },
  mensualSinDatos: {
    titulo: "No pudimos confirmar tu donación mensual",
    texto:
      "Si completaste el proceso en Mercado Pago, te va a llegar la confirmación por mail. También podés revisarla en tu cuenta de Mercado Pago (Perfil → Suscripciones).",
  },
};

type Resultado = keyof typeof MENSAJES;

function estado(status: string | null): Resultado {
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

// Estado de la suscripción que devuelve /api/donar/suscripcion (ver EstadoSuscripcion en lib/mercadopago.ts).
function resultadoMensual(estado: string | undefined): Resultado {
  switch (estado) {
    case "activa":
      return "mensualActiva";
    case "pendiente":
      return "mensualPendiente";
    case "pausada":
    case "cancelada":
      return "mensualInactiva";
    default:
      return "mensualSinDatos";
  }
}

// Consulta el estado de la suscripción al volver de Mercado Pago.
function useSuscripcion(id: string | null) {
  const [datos, setDatos] = useState<{ resultado: Resultado; monto: number | null } | null>(null);

  useEffect(() => {
    if (!id) return;
    let vigente = true;
    fetch(`/api/donar/suscripcion?id=${encodeURIComponent(id)}`)
      .then((res) => (res.ok ? res.json() : {}))
      .catch(() => ({}))
      .then((json: { estado?: string; monto?: number | null }) => {
        if (vigente) setDatos({ resultado: resultadoMensual(json.estado), monto: json.monto ?? null });
      });
    return () => {
      vigente = false;
    };
  }, [id]);

  if (!id) return { resultado: "mensualSinDatos" as const, monto: null };
  return datos ?? { resultado: "consultando" as const, monto: null };
}

export function ResultadoDonacion() {
  const params = useSearchParams();
  const mensual = params.get("tipo") === "mensual";
  // collection_status es el nombre viejo del mismo dato; se usa si falta status.
  const unica = estado(params.get("status") ?? params.get("collection_status"));
  const suscripcion = useSuscripcion(mensual ? params.get("preapproval_id") : null);

  const resultado = mensual ? suscripcion.resultado : unica;
  const { titulo } = MENSAJES[resultado];
  const texto =
    resultado === "mensualActiva" && suscripcion.monto
      ? MENSAJES.mensualActiva.texto.replace("el mismo monto", formatoPesos.format(suscripcion.monto))
      : MENSAJES[resultado].texto;
  const reintentar = ["rechazado", "sinCompletar", "mensualPendiente", "mensualInactiva"].includes(resultado);
  const terminado = resultado !== "consultando";

  return (
    <>
      <h1 className="font-display text-4xl font-bold text-forest sm:text-5xl">{titulo}</h1>
      <p className="mt-6 text-lg leading-relaxed text-foreground/80" aria-live="polite">
        {texto}
      </p>
      {terminado && (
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
      )}
    </>
  );
}
