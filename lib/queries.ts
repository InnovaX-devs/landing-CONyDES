import { defineQuery } from "next-sanity";
import { sanityFetch } from "@/sanity/lib/client";
import type { Actividad, ActividadCompleta, Aliado, Configuracion, Integrante } from "./types";

// Regla: el tag de cada consulta es el _type del documento, así el webhook
// de Sanity (/api/revalidate) invalida exactamente lo que cambió.

const CONFIG_QUERY = defineQuery(
  `*[_type == "configuracion"][0]{
    nombre, lema, heroImagen, presentacion, mision, vision, historia, fotoFundacion,
    ejeInvestigacion, ejeEducacion, ejeAccionTerritorial,
    email, instagram, whatsapp, ubicacion, voluntariado, formularioVoluntariado,
    montoMinimo, montosUnica, montosMensual,
    heroEtiqueta, heroBajada, cifras, quienesTitulo, fotoQuienes, fundadoras, proyectos,
    donarTitulo, donarTexto, donarFoto, sumateTitulo, sumateTexto, sumateFoto,
    fotoInvestigacion, fotoEducacion, fotoAccion, tarjetasExtra, queHacemos,
    lemas, mapaTitulo, mapaTexto, puntosMapa, precioPlantin,
    "heroVideoUrl": heroVideo.asset->url
  }`,
);

const ACTIVIDADES_QUERY = defineQuery(
  `*[_type == "actividad" && defined(slug.current)] | order(fecha desc){
    _id, titulo, "slug": slug.current, fecha, eje, resumen, portada
  }`,
);

const ULTIMAS_ACTIVIDADES_QUERY = defineQuery(
  `*[_type == "actividad" && defined(slug.current)] | order(fecha desc)[0...3]{
    _id, titulo, "slug": slug.current, fecha, eje, resumen, portada
  }`,
);

const ACTIVIDADES_POR_EJE_QUERY = defineQuery(
  `*[_type == "actividad" && defined(slug.current) && eje == $eje] | order(fecha desc){
    _id, titulo, "slug": slug.current, fecha, eje, resumen, portada
  }`,
);

const ACTIVIDAD_QUERY = defineQuery(
  `*[_type == "actividad" && slug.current == $slug][0]{
    _id, titulo, "slug": slug.current, fecha, eje, resumen, portada, fotos, descripcion
  }`,
);

const SLUGS_ACTIVIDADES_QUERY = defineQuery(
  `*[_type == "actividad" && defined(slug.current)].slug.current`,
);

const ALIADOS_QUERY = defineQuery(
  `*[_type == "aliado"] | order(orden asc, nombre asc){
    _id, nombre, descripcion, link, logo
  }`,
);

const EQUIPO_QUERY = defineQuery(
  `*[_type == "integrante"] | order(orden asc, nombre asc){
    _id, nombre, rol, bio, foto
  }`,
);

export const getConfiguracion = () =>
  sanityFetch<Configuracion>(CONFIG_QUERY, ["configuracion"]);

export const getActividades = async () =>
  (await sanityFetch<Actividad[]>(ACTIVIDADES_QUERY, ["actividad"])) ?? [];

export const getUltimasActividades = async () =>
  (await sanityFetch<Actividad[]>(ULTIMAS_ACTIVIDADES_QUERY, ["actividad"])) ?? [];

export const getActividadesPorEje = async (eje: string) =>
  (await sanityFetch<Actividad[]>(ACTIVIDADES_POR_EJE_QUERY, ["actividad"], { eje })) ?? [];

export const getActividad = (slug: string) =>
  sanityFetch<ActividadCompleta>(ACTIVIDAD_QUERY, ["actividad"], { slug });

export const getSlugsActividades = async () =>
  (await sanityFetch<string[]>(SLUGS_ACTIVIDADES_QUERY, ["actividad"])) ?? [];

export const getAliados = async () =>
  (await sanityFetch<Aliado[]>(ALIADOS_QUERY, ["aliado"])) ?? [];

export const getEquipo = async () =>
  (await sanityFetch<Integrante[]>(EQUIPO_QUERY, ["integrante"])) ?? [];
