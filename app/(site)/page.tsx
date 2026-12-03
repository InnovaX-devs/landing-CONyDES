import { Suspense } from "react";
import { getConfiguracion } from "@/lib/queries";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <p className="rounded-full bg-peach/20 px-4 py-1 text-sm font-medium text-navy">
        Sitio en construcción
      </p>
      <Suspense fallback={<Portada />}>
        <PortadaConfigurada />
      </Suspense>
      <a
        href="#doná"
        className="rounded-full bg-leaf px-6 py-3 font-medium text-white transition hover:opacity-90"
      >
        Doná
      </a>
    </main>
  );
}

// Textos por defecto: se muestran mientras carga y si Sanity no está configurado.
function Portada({ nombre, lema }: { nombre?: string; lema?: string }) {
  return (
    <>
      <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-leaf sm:text-5xl">
        {nombre ?? "Fundación Conservación y Desarrollo"}
      </h1>
      <p className="max-w-xl text-lg text-foreground/80">
        {lema ?? "Conservación y desarrollo sostenible"}
      </p>
    </>
  );
}

async function PortadaConfigurada() {
  const config = await getConfiguracion();
  return <Portada nombre={config?.nombre} lema={config?.lema} />;
}
