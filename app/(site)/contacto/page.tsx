import type { Metadata } from "next";
import { Suspense } from "react";
import { Mancha, TituloSeccion } from "@/components/Decoracion";
import { EncabezadoPagina } from "@/components/EncabezadoPagina";
import { Pendiente } from "@/components/Pendiente";
import { getConfiguracion } from "@/lib/queries";
import type { Configuracion } from "@/lib/types";

export const metadata: Metadata = {
  title: "Contacto y voluntariado | CONyDES",
  description: "Escribinos o sumate como voluntario/a a la Fundación CONyDES.",
};

// Sin formulario propio a propósito: necesitaría un servicio de envío de mails
// (costo y datos personales que guardar). Se usan los canales que la fundación ya
// atiende (mail, WhatsApp, Instagram) y, para voluntariado, un formulario externo opcional.
export default function ContactoPage() {
  return (
    <main className="flex-1">
      <EncabezadoPagina titulo="Contacto y voluntariado">
        <p className="mt-6 text-lg leading-relaxed text-foreground/80">
          ¿Tenés una consulta, una propuesta o querés sumarte? Escribinos.
        </p>
      </EncabezadoPagina>

      <Suspense fallback={<p className="px-6 pb-20 text-center text-foreground/70">Cargando…</p>}>
        <Contenido />
      </Suspense>
    </main>
  );
}

async function Contenido() {
  const config = await getConfiguracion();
  return (
    <>
      <section className="mx-auto max-w-5xl px-6 pb-20">
        <DatosContacto config={config} />
      </section>
      <Voluntariado config={config} />
    </>
  );
}

const enlace = "font-semibold text-forest underline-offset-4 hover:underline break-words";

function DatosContacto({ config }: { config: Configuracion | null }) {
  const { email, whatsapp, instagram, ubicacion } = config ?? {};
  const datos = [
    email && {
      titulo: "Mail",
      contenido: (
        <a href={`mailto:${email}`} className={enlace}>
          {email}
        </a>
      ),
    },
    whatsapp && {
      titulo: "WhatsApp",
      contenido: (
        <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className={enlace}>
          Escribinos por WhatsApp
        </a>
      ),
    },
    instagram && {
      titulo: "Instagram",
      contenido: (
        <a href={instagram} target="_blank" rel="noopener noreferrer" className={enlace}>
          {usuarioInstagram(instagram)}
        </a>
      ),
    },
    ubicacion && { titulo: "Dónde estamos", contenido: <p>{ubicacion}</p> },
  ].filter((d) => !!d);

  if (datos.length === 0) {
    return <Pendiente campo="el mail, WhatsApp o Instagram (pestaña Contacto y voluntariado)" />;
  }
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {datos.map((d) => (
        <li key={d.titulo} className="rounded-3xl border-t-4 border-peach bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold tracking-wide text-foreground/70 uppercase">{d.titulo}</h2>
          <div className="mt-2">{d.contenido}</div>
        </li>
      ))}
    </ul>
  );
}

function Voluntariado({ config }: { config: Configuracion | null }) {
  const { voluntariado, formularioVoluntariado, email } = config ?? {};
  const asunto = encodeURIComponent("Quiero sumarme como voluntario/a");
  const destino = formularioVoluntariado || (email ? `mailto:${email}?subject=${asunto}` : null);

  return (
    <section id="voluntariado" className="relative isolate overflow-hidden bg-leaf/10 px-6 py-20">
      <Mancha forma="b" color="peach" className="-right-16 -bottom-20 -z-10 size-64 opacity-60" />
      <div className="mx-auto max-w-3xl text-center">
        <TituloSeccion>Sumate como voluntario/a</TituloSeccion>
        {voluntariado ? (
          <p className="mt-6 text-lg leading-relaxed whitespace-pre-line">{voluntariado}</p>
        ) : (
          <div className="mt-6">
            <Pendiente campo="Voluntariado (pestaña Contacto y voluntariado)" />
          </div>
        )}
        {destino && (
          <a
            href={destino}
            {...(formularioVoluntariado ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="mt-8 inline-block rounded-full bg-peach px-7 py-3 font-semibold text-foreground shadow-sm transition hover:bg-peach/85"
          >
            Quiero sumarme
          </a>
        )}
      </div>
    </section>
  );
}

// "https://www.instagram.com/conydes/" → "@conydes". Si no se puede, muestra "Instagram".
function usuarioInstagram(url: string) {
  const usuario = url.match(/instagram\.com\/([\w.]+)/i)?.[1];
  return usuario ? `@${usuario}` : "Instagram";
}
