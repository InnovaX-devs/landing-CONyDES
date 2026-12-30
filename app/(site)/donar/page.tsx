import type { Metadata } from "next";
import { Suspense } from "react";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";
import { FormularioDonacion } from "@/components/FormularioDonacion";
import { minimoEfectivo, montosValidos, precioPlantinEfectivo } from "@/lib/donaciones";
import { mercadoPagoConfigurado } from "@/lib/mercadopago";
import { getConfiguracion } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Doná | CONyDES",
  description: "Doná a la Fundación CONyDES con Mercado Pago y sumate a la conservación y el desarrollo sostenible.",
};

export default function DonarPage() {
  return (
    <main className="flex-1">
      <EncabezadoPagina titulo="Doná a la fundación">
        <p className="mt-6 text-lg leading-relaxed text-foreground/80">
          Tu aporte sostiene nuestro trabajo de investigación, educación ambiental y acción territorial.
        </p>
      </EncabezadoPagina>

      <section className="px-6 pb-20">
        <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-sm sm:p-10">
          <h2 className="mb-6 font-display text-2xl font-bold text-forest">Elegí cómo donar</h2>
          <Suspense fallback={<p className="text-foreground/70">Cargando…</p>}>
            <Formulario />
          </Suspense>
        </div>
      </section>
    </main>
  );
}

async function Formulario() {
  const config = await getConfiguracion();

  // Sin credenciales de Mercado Pago no se muestra un formulario que falle al enviarlo.
  if (!mercadoPagoConfigurado) {
    return (
      <p className="text-foreground/80">
        Muy pronto vas a poder donar con Mercado Pago desde esta página.
        {config?.email && (
          <>
            {" "}
            Mientras tanto, escribinos a{" "}
            <a href={`mailto:${config.email}`} className="font-semibold text-forest underline underline-offset-4">
              {config.email}
            </a>
            .
          </>
        )}
      </p>
    );
  }

  const minimo = minimoEfectivo(config?.montoMinimo);
  return (
    <FormularioDonacion
      montosUnica={montosValidos(config?.montosUnica, minimo)}
      montosMensual={montosValidos(config?.montosMensual, minimo)}
      minimo={minimo}
      precioPlantin={precioPlantinEfectivo(config?.precioPlantin)}
    />
  );
}
