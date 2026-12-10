import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import MercadoPagoConfig, { Payment, PreApproval, Preference } from "mercadopago";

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
// "Pago rechazado" no es un estado de la suscripción sino de cada cobro mensual: lo registra el webhook
// como una donación mensual con estado "rejected".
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

/** Consulta en Mercado Pago el estado actual de una suscripción (para /gracias). */
export async function consultarSuscripcion(id: string) {
  const suscripcion = await obtenerSuscripcion(id);
  return {
    estado: traducirEstadoSuscripcion(suscripcion?.status),
    monto: suscripcion?.auto_recurring?.transaction_amount ?? null,
  };
}

/**
 * Trae una suscripción (preapproval) de Mercado Pago. Devuelve null si no existe
 * (por ejemplo, un id inventado). Cualquier otro error se propaga.
 */
export async function obtenerSuscripcion(id: string) {
  if (!config) throw new Error("Falta MP_ACCESS_TOKEN");
  try {
    return await new PreApproval(config).get({ id });
  } catch (e) {
    if (typeof e === "object" && e !== null && "status" in e && e.status === 404) return null;
    throw e;
  }
}

/**
 * Cobro mensual de una suscripción ("authorized payment"), tal como lo devuelve
 * GET /authorized_payments/<id>. Solo los campos que se usan.
 * - status: scheduled (programado), processed (cobrado o con resultado), recycling (rechazado, se reintenta), cancelled.
 * - payment: el pago que generó el cobro; no existe mientras está programado.
 */
export type CobroSuscripcion = {
  id: number | string;
  preapproval_id?: string;
  status?: string;
  transaction_amount?: number;
  external_reference?: string;
  date_created?: string;
  last_modified?: string;
  debit_date?: string;
  payment?: { id?: number | string; status?: string; status_detail?: string } | null;
};

/**
 * Trae un cobro mensual de una suscripción. El SDK no tiene cliente para este recurso,
 * así que se consulta la API directo con el mismo access token.
 * Devuelve null si no existe; cualquier otro error se propaga.
 */
export async function obtenerCobroSuscripcion(id: string): Promise<CobroSuscripcion | null> {
  if (!accessToken) throw new Error("Falta MP_ACCESS_TOKEN");
  const res = await fetch(`https://api.mercadopago.com/authorized_payments/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Mercado Pago respondió ${res.status} al consultar el cobro ${id}`);
  return (await res.json()) as CobroSuscripcion;
}

/**
 * Valida la firma de una notificación de Mercado Pago (header x-signature).
 *
 * x-signature tiene la forma "ts=<timestamp>,v1=<hmac>". El hmac es un HMAC-SHA256 en hex,
 * con la clave secreta del webhook (MP_WEBHOOK_SECRET), de este texto:
 *   id:<data.id>;request-id:<x-request-id>;ts:<ts>;
 * Si falta data.id o x-request-id, esa parte se omite. Si data.id es alfanumérico va en minúsculas.
 * https://www.mercadopago.com.ar/developers/es/docs/your-integrations/notifications/webhooks
 */
export function firmaWebhookValida({
  firma,
  requestId,
  dataId,
  secreto,
}: {
  firma: string | null;
  requestId: string | null;
  dataId: string | null;
  secreto: string;
}) {
  if (!firma) return false;

  const partes = new Map(
    firma.split(",").map((parte) => {
      const [clave, ...valor] = parte.split("=");
      return [clave.trim(), valor.join("=").trim()] as const;
    }),
  );
  const ts = partes.get("ts");
  const v1 = partes.get("v1");
  if (!ts || !v1) return false;

  let manifiesto = "";
  if (dataId) manifiesto += `id:${/^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId};`;
  if (requestId) manifiesto += `request-id:${requestId};`;
  manifiesto += `ts:${ts};`;

  const esperada = createHmac("sha256", secreto).update(manifiesto).digest();
  const recibida = Buffer.from(v1, "hex");
  return recibida.length === esperada.length && timingSafeEqual(recibida, esperada);
}

/**
 * Consulta un pago en Mercado Pago. Devuelve null si el pago no existe (por ejemplo,
 * la notificación de prueba del panel de Mercado Pago, que manda un id inventado).
 * Cualquier otro error se propaga, para que el webhook responda 500 y Mercado Pago reintente.
 */
export async function obtenerPago(id: string) {
  if (!config) throw new Error("Falta MP_ACCESS_TOKEN");
  try {
    return await new Payment(config).get({ id });
  } catch (e) {
    if (typeof e === "object" && e !== null && "status" in e && e.status === 404) return null;
    throw e;
  }
}
