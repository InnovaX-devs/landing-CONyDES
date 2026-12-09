import type { PaymentResponse } from "mercadopago/dist/clients/payment/commonTypes";
import { writeClient } from "@/sanity/lib/escritura";

// Registro de donaciones en Sanity a partir de los pagos que avisa el webhook de Mercado Pago.
// Solo se usa en el servidor.

type TipoDonacion = "unica" | "mensual";

export type RegistroDonacion = {
  _id: string;
  _type: "donacion";
  tipo: TipoDonacion;
  monto?: number;
  estado?: string;
  mpId: string;
  referencia?: string;
  email?: string;
  fecha?: string;
};

/**
 * Arma el documento `donacion` para un pago de Mercado Pago, o null si el pago no es
 * una donación hecha desde el sitio (la cuenta de la fundación puede recibir otros cobros).
 *
 * El _id sale del id del pago: si Mercado Pago avisa varias veces por el mismo pago
 * (creado, aprobado, devuelto...) se actualiza el mismo registro en lugar de duplicarlo.
 */
export function registroDesdePago(pago: PaymentResponse): RegistroDonacion | null {
  if (pago.id == null) return null;
  const tipo = tipoDeDonacion(pago);
  if (!tipo) return null;

  return {
    _id: `donacion-mp-${pago.id}`,
    _type: "donacion",
    tipo,
    monto: pago.transaction_amount,
    estado: pago.status,
    mpId: String(pago.id),
    referencia: pago.external_reference,
    email: pago.payer?.email || undefined,
    fecha: pago.date_approved ?? pago.date_created,
  };
}

// La preferencia que crea /api/donar lleva metadata.tipo y external_reference "<tipo>-<uuid>".
function tipoDeDonacion(pago: PaymentResponse): TipoDonacion | null {
  const candidatos = [pago.metadata?.tipo, pago.external_reference?.split("-")[0]];
  return candidatos.find((t): t is TipoDonacion => t === "unica" || t === "mensual") ?? null;
}

export async function guardarDonacion(registro: RegistroDonacion) {
  await writeClient.createOrReplace(registro);
}
