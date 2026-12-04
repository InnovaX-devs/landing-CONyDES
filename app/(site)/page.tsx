import Link from "next/link";
import { Suspense } from "react";
import { Mancha, TituloSeccion } from "@/components/Decoracion";
import { FotoSanity } from "@/components/ImagenSanity";
import { Pendiente } from "@/components/Pendiente";
import { TarjetaActividad } from "@/components/TarjetaActividad";
import { getConfiguracion, getUltimasActividades } from "@/lib/queries";
import type { Configuracion } from "@/lib/types";

export default function Home() {
  return (
    <main className="flex-1">
      <Suspense fallback={<Hero />}>
        <HeroConfigurado />
      </Suspense>

      <Suspense fallback={null}>
        <QuienesSomos />
      </Suspense>

      <Suspense fallback={null}>
        <UltimasActividades />
      </Suspense>

      <LlamadoDonar />
    </main>
  );
}

// ---------- Hero ----------

const botonDona =
  "rounded-full bg-peach px-7 py-3 text-base font-semibold text-foreground shadow-sm transition hover:bg-peach/85";

// Con foto: texto blanco sobre un degradé verde oscuro (contraste asegurado).
// Sin foto (o mientras carga): fondo crema con las manchas de la marca.
function Hero({ config }: { config?: Configuracion | null }) {
  const nombre = config?.nombre ?? "Fundación Conservación y Desarrollo";
  const lema = config?.lema ?? "Conservación y desarrollo sostenible";
  const foto = config?.heroImagen?.asset ? config.heroImagen : null;

  return (
    <section className="relative isolate overflow-hidden">
      {foto ? (
        <>
          <FotoSanity imagen={foto} alt="" sizes="100vw" ancho={2400} eager className="-z-20" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest/90 via-forest/60 to-forest/10" />
        </>
      ) : (
        <>
          <Mancha forma="a" color="leaf" className="-left-24 -top-24 -z-10 size-72 opacity-80" />
          <Mancha forma="b" color="peach" className="-right-20 -bottom-28 -z-10 size-80 opacity-80" />
        </>
      )}

      <div className="mx-auto flex min-h-[70vh] max-w-6xl flex-col justify-center px-6 py-20">
        <div className="max-w-2xl">
          <h1
            className={`font-display text-5xl leading-tight font-bold sm:text-6xl ${foto ? "text-white" : "text-forest"}`}
          >
            {nombre}
          </h1>
          <p className={`mt-4 text-lg sm:text-xl ${foto ? "text-white/90" : "text-foreground/80"}`}>{lema}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/donar" className={botonDona}>
              Doná
            </Link>
            <Link
              href="/la-fundacion"
              className={`rounded-full border-2 px-7 py-[10px] text-base font-semibold transition ${
                foto
                  ? "border-white text-white hover:bg-white/15"
                  : "border-forest text-forest hover:bg-forest/10"
              }`}
            >
              Conocé la fundación
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

async function HeroConfigurado() {
  const config = await getConfiguracion();
  return <Hero config={config} />;
}

// ---------- Quiénes somos + misión ----------

async function QuienesSomos() {
  const config = await getConfiguracion();
  const { presentacion, mision } = config ?? {};

  return (
    <section className="mx-auto max-w-4xl space-y-8 px-6 py-20">
      <TituloSeccion>¡Conocé quiénes somos!</TituloSeccion>
      {presentacion ? (
        <p className="text-center text-lg leading-relaxed whitespace-pre-line">{presentacion}</p>
      ) : (
        <Pendiente campo="Quiénes somos (pestaña Inicio)" />
      )}
      {mision ? (
        <div className="relative overflow-hidden rounded-3xl bg-white p-8 shadow-sm sm:p-10">
          <Mancha forma="b" color="leaf" className="-top-10 -right-10 size-32 opacity-40" />
          <h3 className="font-display text-2xl font-bold text-forest">Nuestra misión</h3>
          <p className="relative mt-3 leading-relaxed whitespace-pre-line">{mision}</p>
        </div>
      ) : (
        <Pendiente campo="Misión (pestaña La Fundación)" />
      )}
      <div className="text-center">
        <Link href="/la-fundacion" className="font-semibold text-forest underline-offset-4 hover:underline">
          Más sobre la fundación →
        </Link>
      </div>
    </section>
  );
}

// ---------- Últimas actividades ----------

async function UltimasActividades() {
  const actividades = await getUltimasActividades();
  if (actividades.length === 0) return null;

  return (
    <section className="bg-leaf/10 py-20">
      <div className="mx-auto max-w-6xl space-y-10 px-6">
        <TituloSeccion>Últimas actividades</TituloSeccion>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {actividades.map((a) => (
            <li key={a._id}>
              <TarjetaActividad actividad={a} />
            </li>
          ))}
        </ul>
        <div className="text-center">
          <Link href="/actividades" className="font-semibold text-forest underline-offset-4 hover:underline">
            Ver todas las actividades →
          </Link>
        </div>
      </div>
    </section>
  );
}

// ---------- Llamado a donar ----------

function LlamadoDonar() {
  return (
    <section className="relative isolate overflow-hidden px-6 py-20">
      <Mancha forma="a" color="peach" className="-left-16 top-1/2 -z-10 size-56 -translate-y-1/2 opacity-60" />
      <div className="mx-auto max-w-2xl text-center">
        <TituloSeccion>Sumate con tu aporte</TituloSeccion>
        <p className="mt-4 text-lg text-foreground/80">
          Podés hacer una donación única o mensual con Mercado Pago.
        </p>
        <Link href="/donar" className={`mt-8 inline-block ${botonDona}`}>
          Quiero donar
        </Link>
      </div>
    </section>
  );
}
