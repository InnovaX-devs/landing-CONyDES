import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Mancha, Rayitos, TituloSeccion } from "@/components/Decoracion";
import { FormularioDonacion } from "@/components/FormularioDonacion";
import { FotoSanity } from "@/components/ImagenSanity";
import { TarjetaActividad } from "@/components/TarjetaActividad";
import { minimoEfectivo, montosValidos } from "@/lib/donaciones";
import { EJES } from "@/lib/ejes";
import { mercadoPagoConfigurado } from "@/lib/mercadopago";
import { getAliados, getConfiguracion, getEquipo, getUltimasActividades } from "@/lib/queries";
import type { Configuracion } from "@/lib/types";
import cascada from "@/public/fotos/cascada.jpg";
import flores from "@/public/fotos/flores.jpg";
import heroFoto from "@/public/fotos/hero.jpg";
import rio from "@/public/fotos/rio.jpg";
import valle from "@/public/fotos/valle.jpg";
import valleArboles from "@/public/fotos/valle-arboles.jpg";

// Textos del mockup: se usan mientras el campo esté vacío en /admin.
const MISION =
  "Contribuir activamente a la protección, conservación y regeneración del patrimonio natural y cultural del Espinal y otros ecosistemas, articulando investigación, educación y acción territorial, para fortalecer los vínculos entre la sociedad y la naturaleza.";
const VISION =
  "Revalorizar la conservación y regenerar la memoria de los bosques, para lograr un futuro sostenible donde el desarrollo humano esté en equilibrio con los ecosistemas naturales.";
const FORMULARIO = "https://forms.gle/j8hERtq9ofRtorDb7";

const TEXTO_EJES: { foto: StaticImageData; texto: string }[] = [
  { foto: cascada, texto: "Conocer los territorios, sus ecosistemas, sus dinámicas y desafíos nos permite comprenderlos y tomar mejores decisiones." },
  { foto: flores, texto: "Promovemos la curiosidad, compartimos conocimientos y generamos herramientas para interpretar lo que nos rodea." },
  { foto: rio, texto: "A través de proyectos y estrategias de conservación y regeneración en el territorio." },
];

const LIC = "Licenciada en Ciencias Biológicas";
const LICO = "Licenciado en Ciencias Biológicas";
const EQUIPO = [
  ["Belén Flores", "Presidenta", "Licenciada y Profesora en Ciencias Biológicas, Investigadora"],
  ["Inés Fernández", "Vicepresidenta", LIC], ["Rocío Borghi", "Tesorera", LIC],
  ["Ana Belén Lingua", "Secretaria", LIC], ["Carolina Raimundo", "", LIC],
  ["Camila Costantino", "", LIC], ["Facundo Martina", "", LICO], ["Rocío Pomilio", "", LIC],
  ["Gustavo Bertolone", "", "Ingeniero Agrónomo"], ["Candelaria Gabutti", "", LIC],
  ["Nicolás Muratore", "", LICO], ["Joaquín Balbi", "", LICO], ["Valentina Conti", "", LIC],
  ["Verónica Cardozo", "", LIC], ["Adriana Garofolo", "", "Trabajadora social"],
].map(([nombre, rol, bio]) => ({ _id: nombre, nombre, rol, bio }));

const ALIADOS = [
  "UNRC", "Fundación Monte Alegre", "Ministerio de Bioagroindustria", "Bosquecito Autóctono El Espinal",
  "Vivero Rojo", "Reserva Provincial Corredor del Chocancharava", "Municipalidad de Río Cuarto",
  "Municipalidad de Las Higueras", "Fundación BioRed", "EcoNova Consultora Ambiental",
].map((nombre) => ({ _id: nombre, nombre }));

const contenedor = "mx-auto max-w-6xl px-6";
const tarjeta = "rounded-3xl bg-white shadow-[0_6px_24px_rgba(63,113,79,0.08)]";

export default function Home() {
  return (
    <main className="flex-1">
      <Suspense fallback={<Hero />}>
        <HeroConfigurado />
      </Suspense>
      <Suspense fallback={null}>
        <Contenido />
      </Suspense>
    </main>
  );
}

function Hero({ config }: { config?: Configuracion | null }) {
  const lema = config?.lema ?? "Conservación y desarrollo sostenible";
  return (
    <section className="relative isolate overflow-hidden text-white">
      {config?.heroImagen?.asset ? (
        <FotoSanity imagen={config.heroImagen} alt="" sizes="100vw" ancho={2400} eager className="-z-20" />
      ) : (
        <Image src={heroFoto} alt="" fill sizes="100vw" loading="eager" fetchPriority="high" className="-z-20 object-cover" />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#284a33]/95 via-forest/70 to-forest/5" />
      <div className={`${contenedor} pt-24 pb-36`}>
        <div className="max-w-2xl space-y-6">
          <p className="w-fit rounded-full bg-peach px-4 py-2 text-sm font-bold text-foreground">¡Comienza una nueva etapa!</p>
          <h1 className="font-display text-5xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl">{lema}</h1>
          <p className="text-xl leading-relaxed text-white/90">
            Protegemos y regeneramos el patrimonio natural y cultural del Espinal desde Río Cuarto, Córdoba.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/donar" className="rounded-full bg-peach px-9 py-4 font-bold text-foreground hover:bg-peach/85">Doná</Link>
            <Link href="/la-fundacion" className="rounded-full border-2 border-white px-8 py-[14px] font-semibold hover:bg-white/15">
              Conocé la fundación
            </Link>
          </div>
        </div>
        <div className="mt-14 w-fit max-w-xs rounded-2xl border border-background/35 bg-background/15 px-6 py-5">
          <p className="text-4xl font-extrabold text-peach">2</p>
          <p className="mt-1 text-sm">reservas acompañadas con planes de gestión y educación</p>
        </div>
      </div>
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true" className="absolute -bottom-px left-0 h-[70px] w-full text-background">
        <path d="M0,48 C240,92 480,8 760,36 C1040,64 1220,22 1440,40 L1440,80 L0,80 Z" fill="currentColor" />
      </svg>
    </section>
  );
}

async function HeroConfigurado() {
  return <Hero config={await getConfiguracion()} />;
}

async function Contenido() {
  const [config, actividades, equipoCargado, aliadosCargados] = await Promise.all([
    getConfiguracion(), getUltimasActividades(), getEquipo(), getAliados(),
  ]);
  const equipo = equipoCargado.length ? equipoCargado : EQUIPO;
  const aliados = aliadosCargados.length ? aliadosCargados : ALIADOS;
  const minimo = minimoEfectivo(config?.montoMinimo);

  return (
    <>
      <section className={`${contenedor} grid items-center gap-16 py-20 lg:grid-cols-2`}>
        <div className="space-y-6">
          <Rayitos />
          <h2 className="font-display text-4xl font-extrabold text-forest sm:text-5xl">¡Conocé quiénes somos!</h2>
          {config?.presentacion && <p className="text-lg leading-relaxed whitespace-pre-line">{config.presentacion}</p>}
          {[["Misión", config?.mision ?? MISION, "border-peach"], ["Visión", config?.vision ?? VISION, "border-leaf"]].map(([titulo, texto, borde]) => (
            <div key={titulo} className={`${tarjeta} ${borde} border-t-4 p-7`}>
              <h3 className="mb-2 text-xl font-bold text-forest">{titulo}</h3>
              <p className="leading-relaxed">{texto}</p>
            </div>
          ))}
        </div>
        <div className="relative isolate h-[520px]">
          <Mancha forma="a" color="peach" className="-top-10 -right-10 -z-10 size-56" />
          <Mancha forma="b" color="leaf" className="-bottom-9 -left-9 -z-10 size-44" />
          <Image src={valle} alt="Valle serrano con rocas y pastizal verde" fill sizes="(min-width: 1024px) 50vw, 100vw" className="rounded-[2rem] object-cover" />
        </div>
      </section>

      <section className={`${contenedor} grid gap-7 pb-20 md:grid-cols-2`}>
        <div className="space-y-5 rounded-3xl bg-leaf/15 p-8">
          <h3 className="text-2xl font-extrabold text-forest">Miembros fundadoras</h3>
          {[
            ["EN", "Evangelina Natale", "Doctora en Ciencias Biológicas y Magíster en Manejo de Vida Silvestre. Docente de la UNRC, investigadora del CONICET."],
            ["JJ", "Julia Junquera", "Licenciada en Ciencias Biológicas y Magíster en Manejo de Vida Silvestre. Docente del Colegio Santa Eufrasia."],
          ].map(([ini, nombre, bio]) => (
            <div key={ini} className="flex gap-4">
              <span className="flex size-13 shrink-0 items-center justify-center rounded-full bg-forest font-extrabold text-white">{ini}</span>
              <p className="text-sm leading-relaxed"><strong>{nombre}</strong><br />{bio}</p>
            </div>
          ))}
        </div>
        <div className={`${tarjeta} space-y-5 p-8`}>
          <h3 className="text-2xl font-extrabold text-forest">Proyectos destacados</h3>
          {([
            [rio, "Plan de Gestión de la Reserva Provincial de Uso Múltiple Corredor del Chocancharava"],
            [flores, "Propuesta educativa y aula didáctica de la Reserva Natural Urbana Bosque Autóctono El Espinal"],
          ] as const).map(([foto, titulo]) => (
            <div key={titulo} className="flex items-center gap-4">
              <Image src={foto} alt="" sizes="110px" className="size-28 shrink-0 rounded-2xl object-cover" />
              <p className="font-semibold">{titulo}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-leaf/10 py-20">
        <div className={`${contenedor} space-y-11`}>
          <TituloSeccion>¿Cómo trabajamos?</TituloSeccion>
          <div className="grid gap-7 md:grid-cols-3">
            {EJES.map((eje, i) => (
              <Link key={eje.value} href={`/ejes/${eje.value}`} className={`${tarjeta} overflow-hidden hover:shadow-lg`}>
                <Image src={TEXTO_EJES[i].foto} alt="" sizes="(min-width: 768px) 33vw, 100vw" className="h-52 w-full object-cover" />
                <div className="space-y-3 p-7">
                  <span className="inline-block rounded-full bg-peach/25 px-3 py-1.5 text-xs font-bold">Eje {i + 1}</span>
                  <h3 className="text-2xl font-bold text-forest">{eje.title}</h3>
                  <p className="text-sm leading-relaxed">{config?.[eje.campo] ?? TEXTO_EJES[i].texto}</p>
                </div>
              </Link>
            ))}
          </div>
          <ul className="flex flex-wrap justify-center gap-3">
            {["Forestaciones", "Charlas de educación ambiental", "Planes de gestión"].map((t) => (
              <li key={t} className="rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white">{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`${contenedor} space-y-10 py-20`}>
        <TituloSeccion>Nuestro equipo</TituloSeccion>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {equipo.map((p) => (
            <li key={p._id} className={`${tarjeta} flex items-center gap-4 p-4`}>
              <span className="flex size-13 shrink-0 items-center justify-center rounded-full border-[3px] border-peach/60 bg-leaf/20 font-extrabold text-forest">
                {p.nombre.split(" ").filter(Boolean).slice(0, 2).map((n) => n[0]).join("")}
              </span>
              <div className="min-w-0">
                <p className="font-bold">{p.nombre}</p>
                {p.rol && <p className="text-xs font-bold text-forest">{p.rol}</p>}
                {p.bio && <p className="text-xs text-foreground/80">{p.bio}</p>}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {actividades.length > 0 && (
        <section className="bg-leaf/10 py-20">
          <div className={`${contenedor} space-y-10`}>
            <TituloSeccion>Actividades y novedades</TituloSeccion>
            <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {actividades.map((a) => <li key={a._id}><TarjetaActividad actividad={a} /></li>)}
            </ul>
            <p className="text-center">
              <Link href="/actividades" className="font-bold text-forest hover:underline">Ver todas →</Link>
            </p>
          </div>
        </section>
      )}

      <section className="relative isolate overflow-hidden py-24">
        <Image src={cascada} alt="" fill sizes="100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-[#284a33]/90" />
        <div className={`${contenedor} grid items-center gap-14 lg:grid-cols-2`}>
          <div className="space-y-5 text-white">
            <Rayitos />
            <h2 className="text-4xl font-extrabold sm:text-5xl">Sumate con tu aporte</h2>
            <p className="text-lg leading-relaxed text-white/90">
              Podés hacer una donación única o mensual con Mercado Pago. El pago es seguro y va directo a la fundación.
            </p>
          </div>
          <div className="rounded-[2rem] bg-background p-8 shadow-2xl">
            {mercadoPagoConfigurado ? (
              <FormularioDonacion
                montosUnica={montosValidos(config?.montosUnica, minimo)}
                montosMensual={montosValidos(config?.montosMensual, minimo)}
                minimo={minimo}
              />
            ) : (
              <Link href="/donar" className="block rounded-full bg-peach p-4 text-center text-lg font-extrabold">Quiero donar</Link>
            )}
          </div>
        </div>
      </section>

      <section id="sumate" className="relative isolate overflow-hidden py-20">
        <Image src={valleArboles} alt="" fill sizes="100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-peach/95 via-peach/90 to-peach/25" />
        <div className={`${contenedor} space-y-5`}>
          <h2 className="text-4xl font-extrabold sm:text-5xl">¡Quiero sumarme!</h2>
          <p className="max-w-xl text-lg leading-relaxed">
            Voluntariado, trabajo en territorio y propuestas para colaborar con la fundación. Completá el formulario y te contactamos.
          </p>
          <a href={config?.formularioVoluntariado ?? FORMULARIO} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full bg-forest px-8 py-4 font-bold text-white hover:bg-forest/90">
            Completar el formulario
          </a>
        </div>
      </section>

      <section className={`${contenedor} space-y-10 py-20`}>
        <TituloSeccion>Aliados</TituloSeccion>
        <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {aliados.map((a) => (
            <li key={a._id} className="flex min-h-24 items-center justify-center rounded-2xl border-2 border-dashed border-leaf/50 bg-white p-4 text-center text-sm font-semibold text-forest">
              {a.nombre}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
