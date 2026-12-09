import type { Metadata } from "next";
import { Suspense } from "react";
import { Mancha } from "@/components/Decoracion";
import { ResultadoDonacion } from "@/components/ResultadoDonacion";

export const metadata: Metadata = {
  title: "Gracias | CONyDES",
  robots: { index: false }, // solo se llega desde Mercado Pago
};

// La página es estática; el mensaje según el resultado del pago lo arma el navegador
// leyendo los parámetros que agrega Mercado Pago a la URL (?status=...).
export default function GraciasPage() {
  return (
    <main className="relative isolate flex flex-1 items-center overflow-hidden px-6 py-20">
      <Mancha forma="a" color="leaf" className="-top-20 -left-20 -z-10 size-64 opacity-70" />
      <Mancha forma="b" color="peach" className="-right-20 -bottom-24 -z-10 size-72 opacity-70" />
      <div className="mx-auto max-w-2xl text-center">
        <Suspense fallback={<h1 className="font-display text-4xl font-bold text-forest">Gracias</h1>}>
          <ResultadoDonacion />
        </Suspense>
      </div>
    </main>
  );
}
