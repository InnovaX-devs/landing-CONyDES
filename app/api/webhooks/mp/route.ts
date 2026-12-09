import { type NextRequest, NextResponse } from "next/server";
import { guardarDonacion, registroDesdePago } from "@/lib/registroDonaciones";
import { firmaWebhookValida, mercadoPagoConfigurado, obtenerPago } from "@/lib/mercadopago";
import { escrituraConfigurada } from "@/sanity/lib/escritura";

// Webhook de Mercado Pago. Se configura en Tus integraciones → la aplicación → Webhooks:
// URL https://<dominio>/api/webhooks/mp, evento "Pagos". La clave secreta que muestra
// ese panel va en MP_WEBHOOK_SECRET.
//
// Mercado Pago reintenta mientras no reciba 200/201, así que:
// - 401 si la firma no es válida (no viene de Mercado Pago),
// - 200 si el aviso no nos interesa (otro tipo de evento, un pago que no es donación),
// - 500 si falla algo de nuestro lado (Mercado Pago o Sanity caídos), para que reintente.
//
// Nunca se confía en el contenido del aviso: con el id se consulta el pago a Mercado Pago
// y se guarda lo que responde la API. Por eso procesar el mismo aviso dos veces no hace daño.
export async function POST(req: NextRequest) {
  const secreto = process.env.MP_WEBHOOK_SECRET;
  if (!secreto || !mercadoPagoConfigurado || !escrituraConfigurada) {
    console.error(
      "[webhook mp] Falta configurar MP_WEBHOOK_SECRET, MP_ACCESS_TOKEN o SANITY_API_WRITE_TOKEN/NEXT_PUBLIC_SANITY_PROJECT_ID",
    );
    return respuesta("Webhook no configurado", 500);
  }

  const cuerpo = (await req.json().catch(() => null)) as { type?: unknown; data?: { id?: unknown } } | null;
  const params = req.nextUrl.searchParams;
  // La firma se calcula con el data.id de la URL; el cuerpo trae los mismos datos.
  const dataId = params.get("data.id") ?? (cuerpo?.data?.id != null ? String(cuerpo.data.id) : null);
  const tipo = params.get("type") ?? (typeof cuerpo?.type === "string" ? cuerpo.type : null);

  const firmaOk = firmaWebhookValida({
    firma: req.headers.get("x-signature"),
    requestId: req.headers.get("x-request-id"),
    dataId,
    secreto,
  });
  if (!firmaOk) {
    return respuesta("Firma inválida", 401);
  }

  // Las suscripciones (donación mensual) se suman con el issue #6.
  if (tipo !== "payment" || !dataId) {
    return respuesta(`Ignorado: ${tipo ?? "sin tipo"}`);
  }

  try {
    const pago = await obtenerPago(dataId);
    if (!pago) return respuesta("Ignorado: el pago no existe");

    const registro = registroDesdePago(pago);
    if (!registro) return respuesta("Ignorado: el pago no es una donación del sitio");

    await guardarDonacion(registro);
    return respuesta(`Registrado: ${registro._id} (${registro.estado})`);
  } catch (e) {
    console.error(`[webhook mp] Error al procesar el pago ${dataId}:`, e);
    return respuesta("Error al procesar el aviso", 500);
  }
}

function respuesta(message: string, status = 200) {
  return NextResponse.json({ message }, { status });
}
