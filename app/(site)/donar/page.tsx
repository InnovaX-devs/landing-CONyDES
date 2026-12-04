import type { Metadata } from "next";
import { Suspense } from "react";
import { TituloSeccion } from "@/components/Decoracion";
import { getConfiguracion } from "@/lib/queries";

export const metadata: Metadata = { title: "Doná | CONyDES" };

// Página provisoria: el botón "Doná" ya apunta acá. En los issues #5 y #6
// se reemplaza por el formulario de donación única y mensual con Mercado Pago.
export default function DonarPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-20 text-center">
      <TituloSeccion>Doná a la fundación</TituloSeccion>
      <p className="mt-6 text-lg text-foreground/80">
        Muy pronto vas a poder hacer una donación única o mensual con Mercado Pago desde esta página.
      </p>
      <Suspense fallback={null}>
        <Contacto />
      </Suspense>
    </main>
  );
}

async function Contacto() {
  const config = await getConfiguracion();
  if (!config?.email) return null;
  return (
    <p className="mt-4 text-foreground/80">
      Mientras tanto, escribinos a{" "}
      <a href={`mailto:${config.email}`} className="font-semibold text-forest underline underline-offset-4">
        {config.email}
      </a>
      .
    </p>
  );
}
