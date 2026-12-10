import type { PreApprovalResponse } from "mercadopago/dist/clients/preApproval/commonTypes";
import { type CobroSuscripcion, traducirEstadoSuscripcion } from "@/lib/mercadopago";
import type { RegistroDonacion } from "@/lib/registroDonaciones";
import { writeClient } from "@/sanity/lib/escritura";

// Registro de donaciones mensuales en Sanity a partir de los avisos de suscripciones que recibe
// el webhook de Mercado Pago. Complementa a lib/registroDonaciones.ts (pagos) sin cambiarlo.
// Solo se usa en el servidor.

export type RegistroSuscripcion = {
  _id: string;
  _type: "suscripcion";
  estado: string;
  monto?: number;
  email?: string;
  mpId: string;
  referencia: string;
  fechaAlta?: string;
  proximoCobro?: string;
  actualizada?: string;
};

// /api/donar crea las suscripciones con external_reference "mensual-<uuid>".
function esDelSitio(referencia: string | undefined): referencia is string {
  return typeof referencia === "string" && referencia.startsWith("mensual-");
}

/**
 * Arma el documento `suscripcion` para una suscripción de Mercado Pago, o null si no
 * corresponde registrarla: no es del sitio, o sigue pendiente (el donante empezó y no
 * autorizó; registrarla solo llenaría el panel de intentos abandonados).
 *
 * El _id sale del id de la suscripción: cada aviso (activa, pausada, cancelada...) actualiza
 * el mismo registro.
 */
export function registroDesdeSuscripcion(suscripcion: PreApprovalResponse): RegistroSuscripcion | null {
  if (!suscripcion.id || !esDelSitio(suscripcion.external_reference)) return null;
  const estado = traducirEstadoSuscripcion(suscripcion.status);
  if (estado === "pendiente") return null;

  return {
    _id: `suscripcion-mp-${suscripcion.id}`,
    _type: "suscripcion",
    estado,
    monto: suscripcion.auto_recurring?.transaction_amount,
    email: suscripcion.payer_email || undefined,
    mpId: suscripcion.id,
    referencia: suscripcion.external_reference,
    fechaAlta: suscripcion.date_created,
    proximoCobro: suscripcion.next_payment_date,
    actualizada: suscripcion.last_modified,
  };
}

/**
 * Arma el documento `donacion` (tipo mensual) para un cobro mensual, o null si todavía no
 * hay pago (cobro programado) o la suscripción no es del sitio.
 *
 * Usa el mismo _id que lib/registroDonaciones.ts (`donacion-mp-<id del pago>`): si Mercado Pago
 * también avisa ese pago como "payment", se actualiza el mismo registro en lugar de duplicarlo.
 * Un cobro rechazado queda con estado "rejected"; si Mercado Pago lo reintenta y sale,
 * el reintento es otro pago y queda como otra donación, aprobada.
 */
export function registroDesdeCobro(cobro: CobroSuscripcion, suscripcion: PreApprovalResponse): RegistroDonacion | null {
  const pagoId = cobro.payment?.id;
  if (pagoId == null || !esDelSitio(suscripcion.external_reference)) return null;

  return {
    _id: `donacion-mp-${pagoId}`,
    _type: "donacion",
    tipo: "mensual",
    monto: cobro.transaction_amount,
    estado: cobro.payment?.status,
    mpId: String(pagoId),
    referencia: suscripcion.external_reference,
    email: suscripcion.payer_email || undefined,
    fecha: cobro.last_modified ?? cobro.debit_date ?? cobro.date_created,
  };
}

export async function guardarSuscripcion(registro: RegistroSuscripcion) {
  await writeClient.createOrReplace(registro);
}
