import { type NextRequest, NextResponse } from "next/server";
import { consultarSuscripcion, mercadoPagoConfigurado } from "@/lib/mercadopago";

// GET /api/donar/suscripcion?id=<preapproval_id>
// La usa /gracias al volver de Mercado Pago: el back_url de una suscripción no trae el estado,
// solo el id, así que se consulta acá. Devuelve solo el estado y el monto (nada del donante).
// Es solo para mostrar el mensaje: el registro de la donación lo hace el webhook (#7).
export async function GET(req: NextRequest) {
  if (!mercadoPagoConfigurado) {
    return NextResponse.json({ error: "Las donaciones online todavía no están habilitadas." }, { status: 503 });
  }

  const id = req.nextUrl.searchParams.get("id") ?? "";
  // Los ids de preapproval son alfanuméricos; cualquier otra cosa no se manda a Mercado Pago.
  if (!/^[A-Za-z0-9-]{1,64}$/.test(id)) {
    return NextResponse.json({ error: "Suscripción inválida." }, { status: 400 });
  }

  try {
    const suscripcion = await consultarSuscripcion(id);
    return NextResponse.json(suscripcion, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[donar] Error al consultar la suscripción en Mercado Pago:", e);
    return NextResponse.json({ error: "No pudimos consultar la suscripción." }, { status: 502 });
  }
}
