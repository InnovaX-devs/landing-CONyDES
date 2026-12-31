import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Mancha, Rayitos, TituloSeccion } from "@/components/Decoracion";
import { FormularioDonacion } from "@/components/FormularioDonacion";
import { HeroVideo } from "@/components/HeroVideo";
import { FotoSanity } from "@/components/ImagenSanity";
import { LemasRotativos } from "@/components/LemasRotativos";
import { MapaArgentina } from "@/components/MapaArgentina";
import { TarjetaActividad } from "@/components/TarjetaActividad";
import { minimoEfectivo, montosValidos, precioPlantinEfectivo } from "@/lib/donaciones";
import { EJES } from "@/lib/ejes";
import { mercadoPagoConfigurado } from "@/lib/mercadopago";
import { getAliados, getConfiguracion, getEquipo, getUltimasActividades } from "@/lib/queries";
import type { Configuracion, ImagenSanity, Item, PuntoMapa } from "@/lib/types";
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

// Foto cargada en /admin; si no hay, la original. El contenedor debe ser relative.
function Foto({ imagen, respaldo, alt = "", sizes, className = "" }: {
  imagen?: ImagenSanity; respaldo?: StaticImageData; alt?: string; sizes: string; className?: string;
}) {
  if (imagen?.asset) return <FotoSanity imagen={imagen} alt={alt} sizes={sizes} className={className} />;
  return respaldo ? <Image src={respaldo} alt={alt} fill sizes={sizes} className={`object-cover ${className}`} /> : null;
}

// Frases de la portada (documento de textos de la fundación). Se usan si en /admin no se cargó ninguna.
const LEMAS = [
  "El territorio que habitamos, el futuro que construimos.",
  "Conservar para cuidar, desarrollar para crecer.",
  "Conservación en territorio, desarrollo con sentido.",
];

const MAPA_TEXTO =
  "Trabajamos en el Espinal porque es el lugar que habitamos, conocemos y nos inspira. Pero nuestra mirada no se limita a una sola región. Los principios que nos guían pueden aplicarse a distintos ecosistemas y paisajes.";

// Planes de gestión realizados. Las coordenadas son aproximadas (centro de la localidad o del área
// protegida): se pueden ajustar en /admin → Configuración general → Inicio → Mapa.
const PUNTOS: PuntoMapa[] = [
  {
    _key: "chocancharava",
    nombre: "Reserva Provincial de Uso Múltiple Corredor del Chocancharava",
    detalle: "Plan de gestión (2026)",
    lat: -33.12,
    lon: -64.35,
    enlace: "#proyectos-destacados",
  },
  {
    _key: "la-felipa",
    nombre: "Reserva Natural de Fauna Laguna La Felipa",
    detalle: "Plan de gestión (2023-2024) · Ucacha, Córdoba",
    lat: -33.03,
    lon: -63.5,
  },
  {
    _key: "la-quebrada",
    nombre: "Reserva Hídrica Provincial Parque La Quebrada",
    detalle: "Plan de gestión (2021-2023) · Río Ceballos, Córdoba",
    lat: -31.17,
    lon: -64.32,
  },
  {
    _key: "talampaya",
    nombre: "Parque Nacional Talampaya",
    detalle: "Plan de gestión (2017-2018) · La Rioja",
    lat: -29.83,
    lon: -67.83,
  },
];

const FUNDADORAS = [
  { _key: "en", nombre: "Evangelina Natale", bio: "Doctora en Ciencias Biológicas y Magíster en Manejo de Vida Silvestre. Docente de la UNRC, investigadora del CONICET." },
  { _key: "jj", nombre: "Julia Junquera", bio: "Licenciada en Ciencias Biológicas y Magíster en Manejo de Vida Silvestre. Docente del Colegio Santa Eufrasia." },
];
const PROYECTOS = [
  { _key: "p1", titulo: "Plan de Gestión de la Reserva Provincial de Uso Múltiple Corredor del Chocancharava" },
  { _key: "p2", titulo: "Propuesta educativa y aula didáctica de la Reserva Natural Urbana Bosque Autóctono El Espinal" },
];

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
  // Prioridad: frases que rotan cargadas en /admin → la frase principal → las tres frases originales.
  const lemasCargados = (config?.lemas ?? []).map((l) => l?.trim()).filter(Boolean);
  const lemaUnico = config?.lema?.trim();
  const lemas = lemasCargados.length ? lemasCargados : lemaUnico ? [lemaUnico] : LEMAS;
  return (
    <section className="relative isolate overflow-hidden text-white">
      {config?.heroImagen?.asset ? (
        <FotoSanity imagen={config.heroImagen} alt="" sizes="100vw" ancho={2400} eager className="-z-20" />
      ) : (
        <Image src={heroFoto} alt="" fill sizes="100vw" loading="eager" fetchPriority="high" className="-z-20 object-cover" />
      )}
      {config?.heroVideoUrl && <HeroVideo url={config.heroVideoUrl} />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#284a33]/95 via-forest/70 to-forest/5" />
      <div className={`${contenedor} pt-24 pb-36`}>
        <div className="max-w-2xl space-y-6">
          <p className="w-fit rounded-full bg-peach px-4 py-2 text-sm font-bold text-foreground">{config?.heroEtiqueta ?? "¡Comienza una nueva etapa!"}</p>
          <h1 className="font-display text-5xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl">
            {lemas.length > 1 ? <LemasRotativos lemas={lemas} /> : lemas[0]}
          </h1>
          <p className="text-xl leading-relaxed text-white/90">
            {config?.heroBajada ?? "Protegemos y regeneramos el patrimonio natural y cultural del Espinal desde Río Cuarto, Córdoba."}
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/donar" className="rounded-full bg-peach px-9 py-4 font-bold text-foreground hover:bg-peach/85">Doná</Link>
            <Link href="/la-fundacion" className="rounded-full border-2 border-white px-8 py-[14px] font-semibold hover:bg-white/15">
              Conocé la fundación
            </Link>
          </div>
        </div>
        <ul className="mt-14 flex flex-wrap gap-4">
          {(config?.cifras?.length ? config.cifras : [{ _key: "r", numero: "2", texto: "reservas acompañadas con planes de gestión y educación" }]).map((c) => (
            <li key={c._key} className="max-w-xs rounded-2xl border border-background/35 bg-background/15 px-6 py-5">
              <p className="text-4xl font-extrabold text-peach">{c.numero}</p>
              <p className="mt-1 text-sm">{c.texto}</p>
            </li>
          ))}
        </ul>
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
  const puntosCargados = (config?.puntosMapa ?? []).filter(
    (p) => p.nombre && Number.isFinite(p.lat) && Number.isFinite(p.lon),
  );
  const puntosMapa = puntosCargados.length ? puntosCargados : PUNTOS;

  return (
    <>
      <section id="quienes" className={`${contenedor} grid items-center gap-16 py-20 lg:grid-cols-2`}>
        <div className="space-y-6">
          <Rayitos />
          <h2 className="font-display text-4xl font-extrabold text-forest sm:text-5xl">{config?.quienesTitulo ?? "¡Conocé quiénes somos!"}</h2>
          {config?.presentacion && <p className="text-lg leading-relaxed whitespace-pre-line">{config.presentacion}</p>}
          {[["Misión", config?.mision ?? MISION, "border-peach"], ["Visión", config?.vision ?? VISION, "border-leaf"]].map(([titulo, texto, borde]) => (
            <div key={titulo} className={`${tarjeta} ${borde} border-t-4 p-7`}>
              <h3 className="mb-2 text-xl font-bold text-forest">{titulo}</h3>
              <p className="leading-relaxed">{texto}</p>
            </div>
          ))}
          <Link href="/la-fundacion" className="inline-block font-bold text-forest hover:underline">Más sobre la fundación →</Link>
        </div>
        <div className="relative isolate h-[520px]">
          <Mancha forma="a" color="peach" className="-top-10 -right-10 -z-10 size-56" />
          <Mancha forma="b" color="leaf" className="-bottom-9 -left-9 -z-10 size-44" />
          <Foto imagen={config?.fotoQuienes} respaldo={valle} alt="Paisaje serrano" sizes="(min-width: 1024px) 50vw, 100vw" className="rounded-[2rem]" />
        </div>
      </section>

      <section className={`${contenedor} grid gap-7 pb-20 md:grid-cols-2`}>
        <div className="space-y-5 rounded-3xl bg-leaf/15 p-8">
          <h3 className="text-2xl font-extrabold text-forest">Miembros fundadoras</h3>
          {(config?.fundadoras?.length ? config.fundadoras : FUNDADORAS).map((f: Item) => (
            <div key={f._key} className="flex gap-4">
              <span className="relative flex size-13 shrink-0 items-center justify-center overflow-hidden rounded-full bg-forest font-extrabold text-white">
                {f.nombre?.split(" ").slice(0, 2).map((n) => n[0]).join("")}
                <Foto imagen={f.foto} sizes="52px" />
              </span>
              <p className="text-sm leading-relaxed"><strong>{f.nombre}</strong><br />{f.bio}</p>
            </div>
          ))}
        </div>
        <div id="proyectos-destacados" className={`${tarjeta} scroll-mt-24 space-y-5 p-8`}>
          <h3 className="text-2xl font-extrabold text-forest">Proyectos destacados</h3>
          {(config?.proyectos?.length ? config.proyectos : PROYECTOS).map((p: Item, i) => (
            <div key={p._key} className="flex items-center gap-4">
              <div className="relative size-28 shrink-0 overflow-hidden rounded-2xl bg-leaf/20">
                <Foto imagen={p.foto} respaldo={config?.proyectos?.length ? undefined : [rio, flores][i]} sizes="110px" />
              </div>
              <p className="font-semibold">{p.titulo}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="donde-trabajamos" className={`${contenedor} space-y-10 pb-20`}>
        <TituloSeccion>{config?.mapaTitulo ?? "Dónde trabajamos"}</TituloSeccion>
        <p className="mx-auto max-w-2xl text-center text-lg leading-relaxed">{config?.mapaTexto ?? MAPA_TEXTO}</p>
        <MapaArgentina puntos={puntosMapa} />
      </section>

      <section id="ejes" className="bg-leaf/10 py-20">
        <div className={`${contenedor} space-y-11`}>
          <TituloSeccion>¿Cómo trabajamos?</TituloSeccion>
          <div className="grid gap-7 md:grid-cols-3">
            {EJES.map((eje, i) => (
              <Link key={eje.value} href={`/ejes/${eje.value}`} className={`${tarjeta} overflow-hidden hover:shadow-lg`}>
                <div className="relative h-52">
                  <Foto imagen={config?.[(["fotoInvestigacion", "fotoEducacion", "fotoAccion"] as const)[i]]} respaldo={TEXTO_EJES[i].foto} sizes="(min-width: 768px) 33vw, 100vw" />
                </div>
                <div className="space-y-3 p-7">
                  <span className="inline-block rounded-full bg-peach/25 px-3 py-1.5 text-xs font-bold">Eje {i + 1}</span>
                  <h3 className="text-2xl font-bold text-forest">{eje.title}</h3>
                  <p className="text-sm leading-relaxed">{config?.[eje.campo] ?? TEXTO_EJES[i].texto}</p>
                </div>
              </Link>
            ))}
            {config?.tarjetasExtra?.map((t) => (
              <div key={t._key} className={`${tarjeta} overflow-hidden`}>
                {t.foto?.asset && <div className="relative h-52"><Foto imagen={t.foto} sizes="(min-width: 768px) 33vw, 100vw" /></div>}
                <div className="space-y-3 p-7">
                  <h3 className="text-2xl font-bold text-forest">{t.titulo}</h3>
                  <p className="text-sm leading-relaxed">{t.texto}</p>
                </div>
              </div>
            ))}
          </div>
          <ul className="flex flex-wrap justify-center gap-3">
            {(config?.queHacemos?.length ? config.queHacemos : ["Forestaciones", "Charlas de educación ambiental", "Planes de gestión"]).map((t) => (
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

      <section id="actividades" className="bg-leaf/10 py-20">
          <div className={`${contenedor} space-y-10`}>
            <TituloSeccion>Actividades y novedades</TituloSeccion>
            {actividades.length === 0 && <p className="text-center">Pronto vamos a publicar nuestras novedades.</p>}
            <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {actividades.map((a) => <li key={a._id}><TarjetaActividad actividad={a} /></li>)}
            </ul>
            <p className="text-center">
              <Link href="/actividades" className="font-bold text-forest hover:underline">Ver todas →</Link>
            </p>
          </div>
      </section>

      <section className="relative isolate overflow-hidden py-24">
        <Foto imagen={config?.donarFoto} respaldo={cascada} sizes="100vw" className="-z-20" />
        <div className="absolute inset-0 -z-10 bg-[#284a33]/90" />
        <div className={`${contenedor} grid items-center gap-14 lg:grid-cols-2`}>
          <div className="space-y-5 text-white">
            <Rayitos />
            <h2 className="text-4xl font-extrabold sm:text-5xl">{config?.donarTitulo ?? "Sumate con tu aporte"}</h2>
            <p className="text-lg leading-relaxed text-white/90">
              {config?.donarTexto ?? "Podés hacer una donación única o mensual con Mercado Pago. El pago es seguro y va directo a la fundación."}
            </p>
          </div>
          <div className="rounded-[2rem] bg-background p-8 shadow-2xl">
            {mercadoPagoConfigurado ? (
              <FormularioDonacion
                montosUnica={montosValidos(config?.montosUnica, minimo)}
                montosMensual={montosValidos(config?.montosMensual, minimo)}
                minimo={minimo}
                precioPlantin={precioPlantinEfectivo(config?.precioPlantin)}
              />
            ) : (
              <Link href="/donar" className="block rounded-full bg-peach p-4 text-center text-lg font-extrabold">Quiero donar</Link>
            )}
          </div>
        </div>
      </section>

      <section id="sumate" className="relative isolate overflow-hidden py-20">
        <Foto imagen={config?.sumateFoto} respaldo={valleArboles} sizes="100vw" className="-z-20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-peach/95 via-peach/90 to-peach/25" />
        <div className={`${contenedor} space-y-5`}>
          <h2 className="text-4xl font-extrabold sm:text-5xl">{config?.sumateTitulo ?? "¡Quiero sumarme!"}</h2>
          <p className="max-w-xl text-lg leading-relaxed">
            {config?.sumateTexto ?? "Voluntariado, trabajo en territorio y propuestas para colaborar con la fundación. Completá el formulario y te contactamos."}
          </p>
          <a href={config?.formularioVoluntariado ?? FORMULARIO} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full bg-forest px-8 py-4 font-bold text-white hover:bg-forest/90">
            Completar el formulario
          </a>
        </div>
      </section>

      <section id="aliados" className={`${contenedor} space-y-10 py-20`}>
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
