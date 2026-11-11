import { NextResponse } from "next/server";

// TODO: validar la firma (MP_WEBHOOK_SECRET), consultar el pago/suscripción
// y registrar la donación en Sanity.
export async function POST() {
  return NextResponse.json({ message: "Webhook MP: pendiente de implementar" }, { status: 501 });
}
