import { defineQuery } from "next-sanity";
import { sanityFetch } from "@/sanity/lib/client";
import type { Configuracion } from "@/lib/types";

const CONFIG_QUERY = defineQuery(
  `*[_type == "configuracion"][0]{nombre, lema, email, instagram, montosUnica, montosMensual}`,
);

export default async function Home() {
  const config = await sanityFetch<Configuracion>(CONFIG_QUERY, ["configuracion"]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <p className="rounded-full bg-peach/20 px-4 py-1 text-sm font-medium text-navy">
        Sitio en construcción
      </p>
      <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-leaf sm:text-5xl">
        {config?.nombre ?? "Fundación Conservación y Desarrollo"}
      </h1>
      <p className="max-w-xl text-lg text-foreground/80">
        {config?.lema ?? "Conservación y desarrollo sostenible"}
      </p>
      <a
        href="#doná"
        className="rounded-full bg-leaf px-6 py-3 font-medium text-white transition hover:opacity-90"
      >
        Doná
      </a>
    </main>
  );
}
