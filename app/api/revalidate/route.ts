import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

// Webhook de Sanity: cuando se publica contenido, invalida solo los tags afectados
// (sin hacer un deploy nuevo, para no gastar créditos de Netlify).
// Configurar en Sanity: proyección {_type} y el secreto SANITY_REVALIDATE_SECRET.
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ message: "Falta SANITY_REVALIDATE_SECRET" }, { status: 500 });
  }

  const { isValidSignature, body } = await parseBody<{ _type?: string }>(req, secret, true);
  if (!isValidSignature) {
    return NextResponse.json({ message: "Firma inválida" }, { status: 401 });
  }
  if (!body?._type) {
    return NextResponse.json({ message: "Falta _type" }, { status: 400 });
  }

  revalidateTag(body._type, "max");
  return NextResponse.json({ revalidated: body._type });
}
