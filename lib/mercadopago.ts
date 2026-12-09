import { randomUUID } from "node:crypto";
import MercadoPagoConfig, { Preference } from "mercadopago";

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
