import { type NextRequest, NextResponse } from "next/server";
import { minimoEfectivo, validarEmail, validarMonto } from "@/lib/donaciones";
import { crearDonacionMensual, crearDonacionUnica, mercadoPagoConfigurado } from "@/lib/mercadopago";
import { getConfiguracion } from "@/lib/queries";

// Recibe { tipo, monto, email? } del formulario de /donar, crea el pago (única) o la
// suscripción (mensual) en Mercado Pago y devuelve { url } para redirigir al donante.
// La tarjeta se carga en Mercado Pago: nunca pasa por este servidor.
export async function POST(req: NextRequest) {
  if (!mercadoPagoConfigurado) {
    return error("Las donaciones online todavía no están habilitadas.", 503);
  }

  const datos: unknown = await req.json().catch(() => null);
  if (!datos || typeof datos !== "object") {
    return error("Pedido inválido.", 400);
  }
  const {
    tipo,
    monto: montoRecibido,
    email: emailRecibido,
  } = datos as { tipo?: unknown; monto?: unknown; email?: unknown };

  if (tipo !== "unica" && tipo !== "mensual") {
    return error("Tipo de donación inválido.", 400);
  }

  // El mínimo se lee del panel (consulta cacheada; se actualiza con el webhook de Sanity).
  const minimo = minimoEfectivo((await getConfiguracion())?.montoMinimo);
  const validacion = validarMonto(montoRecibido, minimo);
  if ("error" in validacion) {
    return error(validacion.error, 400);
  }

  const sitio = urlDelSitio(req);

  if (tipo === "mensual") {
    const validacionEmail = validarEmail(emailRecibido);
    if ("error" in validacionEmail) {
      return error(validacionEmail.error, 400);
    }
    try {
      const url = await crearDonacionMensual({ monto: validacion.monto, email: validacionEmail.email, sitio });
      return NextResponse.json({ url });
    } catch (e) {
      console.error("[donar] Error al crear la suscripción de Mercado Pago:", e);
      return error("No pudimos conectar con Mercado Pago. Probá de nuevo en unos minutos.", 502);
    }
  }

  try {
    const url = await crearDonacionUnica({ monto: validacion.monto, sitio });
    return NextResponse.json({ url });
  } catch (e) {
    console.error("[donar] Error al crear la preferencia de Mercado Pago:", e);
    return error("No pudimos conectar con Mercado Pago. Probá de nuevo en unos minutos.", 502);
  }
}

function error(mensaje: string, status: number) {
  return NextResponse.json({ error: mensaje }, { status });
}

// URL pública del sitio para las back_urls (y el back_url de la suscripción). En local, si NEXT_PUBLIC_SITE_URL no está,
// se usa la dirección desde la que llegó el pedido.
function urlDelSitio(req: NextRequest) {
  return (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).replace(/\/+$/, "");
}
