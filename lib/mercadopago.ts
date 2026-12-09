import { randomUUID } from "node:crypto";
import MercadoPagoConfig, { PreApproval, Preference } from "mercadopago";

// Cliente de Mercado Pago. Solo se usa en el servidor: el access token nunca llega al navegador.
// Con credenciales de prueba (de un usuario vendedor de prueba) todo funciona en modo sandbox.

const accessToken = process.env.MP_ACCESS_TOKEN;

export const mercadoPagoConfigurado = Boolean(accessToken);

const config = accessToken ? new MercadoPagoConfig({ accessToken, options: { timeout: 10_000 } }) : null;

/**
 * Crea una preferencia de Checkout Pro para una donación única y devuelve la URL
 * de Mercado Pago a la que hay que mandar al donante.
 *
 * No se pasa notification_url: los avisos de pago llegan al webhook configurado en el
 * panel de Mercado Pago (issue #7), que es el que firma las notificaciones con MP_WEBHOOK_SECRET.
 */
export async function crearDonacionUnica({ monto, sitio }: { monto: number; sitio: string }) {
  if (!config) throw new Error("Falta MP_ACCESS_TOKEN");

  // Mercado Pago solo acepta volver solo al sitio (auto_return) con URLs https.
  // En local (http://localhost) el donante vuelve con el botón "Volver al sitio".
  const https = sitio.startsWith("https://");

  const preferencia = await new Preference(config).create({
    body: {
      items: [
        {
          id: "donacion-unica",
          title: "Donación a la Fundación CONyDES",
          quantity: 1,
          currency_id: "ARS",
          unit_price: monto,
        },
      ],
      // Para identificar la donación en el panel de Mercado Pago y en el webhook (#7).
      external_reference: `unica-${randomUUID()}`,
      metadata: { tipo: "unica" },
      // Lo que ve el donante en el resumen de la tarjeta.
      statement_descriptor: "CONYDES",
      // Una donación no se paga en cuotas (las cuotas suman intereses al donante).
      payment_methods: { installments: 1 },
      back_urls: {
        success: `${sitio}/gracias`,
        pending: `${sitio}/gracias`,
        failure: `${sitio}/gracias`,
      },
      ...(https ? { auto_return: "approved" } : {}),
    },
  });

  const url = preferencia.init_point ?? preferencia.sandbox_init_point;
  if (!url) throw new Error("Mercado Pago no devolvió la URL de pago");
  return url;
}

/**
 * Crea una suscripción (preapproval sin plan) para una donación mensual y devuelve la URL
 * de Mercado Pago donde el donante carga la tarjeta y autoriza el cobro mensual.
 *
 * - Se crea en estado "pending" y sin tarjeta: el donante la autoriza en Mercado Pago.
 * - Mercado Pago exige payer_email, y el donante tiene que entrar con la cuenta de ese mail.
 * - El primer cobro se hace al autorizarla y después uno por mes, por el mismo monto.
 * - Si un cobro se rechaza, Mercado Pago lo reintenta solo; si sigue fallando, cancela la suscripción.
 * - El donante la puede pausar o cancelar cuando quiera desde su cuenta de Mercado Pago.
 *
 * Igual que la única, no lleva notification_url: los avisos llegan al webhook del panel (#7).
 */
export async function crearDonacionMensual({ monto, email, sitio }: { monto: number; email: string; sitio: string }) {
  if (!config) throw new Error("Falta MP_ACCESS_TOKEN");

  const suscripcion = await new PreApproval(config).create({
    body: {
      reason: "Donación mensual a la Fundación CONyDES",
      external_reference: `mensual-${randomUUID()}`,
      payer_email: email,
      auto_recurring: {
        frequency: 1,
        frequency_type: "months",
        transaction_amount: monto,
        currency_id: "ARS",
      },
      // Al terminar, Mercado Pago vuelve acá y agrega ?preapproval_id=<id>.
      // A diferencia de Checkout Pro, Mercado Pago no acepta direcciones de localhost.
      back_url: `${sitio}/gracias?tipo=mensual`,
      status: "pending",
    },
  });

  if (!suscripcion.init_point) throw new Error("Mercado Pago no devolvió la URL de la suscripción");
  return suscripcion.init_point;
}

// Estados de una suscripción en Mercado Pago, traducidos a los nuestros.
// "Pago rechazado" no es un estado de la suscripción sino de cada cobro mensual: lo avisa el webhook (#7).
export type EstadoSuscripcion = "activa" | "pendiente" | "pausada" | "cancelada" | "desconocida";

export function traducirEstadoSuscripcion(status: string | undefined): EstadoSuscripcion {
  switch (status) {
    case "authorized":
      return "activa";
    case "pending":
      return "pendiente";
    case "paused":
      return "pausada";
    case "cancelled":
      return "cancelada";
    default:
      return "desconocida";
  }
}

/** Consulta en Mercado Pago el estado actual de una suscripción. */
export async function consultarSuscripcion(id: string) {
  if (!config) throw new Error("Falta MP_ACCESS_TOKEN");
  const suscripcion = await new PreApproval(config).get({ id });
  return {
    estado: traducirEstadoSuscripcion(suscripcion.status),
    monto: suscripcion.auto_recurring?.transaction_amount ?? null,
  };
}
