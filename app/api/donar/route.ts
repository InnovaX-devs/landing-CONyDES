import { NextResponse } from "next/server";

// TODO (etapa 4 y 5): crear la preferencia de Checkout Pro (única)
// o la suscripción/preapproval (mensual) con el SDK de Mercado Pago.
export async function POST() {
  return NextResponse.json({ message: "Donaciones: pendiente de implementar" }, { status: 501 });
}
