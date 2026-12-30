import type { PortableTextBlock } from "next-sanity";

// Imagen de Sanity tal como la devuelve una query (se pasa a urlFor()).
// hotspot y crop hacen que el recorte respete el punto de interés marcado en el panel.
export type ImagenSanity = {
  asset?: { _ref: string };
  hotspot?: { x: number; y: number; height: number; width: number };
  crop?: { top: number; bottom: number; left: number; right: number };
  alt?: string;
};

export type Item = {
  _key: string;
  numero?: string;
  texto?: string;
  nombre?: string;
  bio?: string;
  titulo?: string;
  foto?: ImagenSanity;
};

// Lugar del mapa de Argentina (Configuración general → Inicio → Mapa).
export type PuntoMapa = {
  _key: string;
  nombre: string;
  detalle?: string;
  descripcion?: string;
  lat: number;
  lon: number;
  enlace?: string;
};

export type Configuracion = {
  heroVideoUrl?: string;
  lemas?: string[];
  mapaTitulo?: string;
  mapaTexto?: string;
  puntosMapa?: PuntoMapa[];
  precioPlantin?: number;
  heroEtiqueta?: string;
  heroBajada?: string;
  cifras?: Item[];
  quienesTitulo?: string;
  fotoQuienes?: ImagenSanity;
  fundadoras?: Item[];
  proyectos?: Item[];
  donarTitulo?: string;
  donarTexto?: string;
  donarFoto?: ImagenSanity;
  sumateTitulo?: string;
  sumateTexto?: string;
  sumateFoto?: ImagenSanity;
  fotoInvestigacion?: ImagenSanity;
  fotoEducacion?: ImagenSanity;
  fotoAccion?: ImagenSanity;
  tarjetasExtra?: Item[];
  queHacemos?: string[];
  nombre?: string;
  lema?: string;
  heroImagen?: ImagenSanity;
  presentacion?: string;
  mision?: string;
  vision?: string;
  historia?: PortableTextBlock[];
  fotoFundacion?: ImagenSanity;
  ejeInvestigacion?: string;
  ejeEducacion?: string;
  ejeAccionTerritorial?: string;
  email?: string;
  instagram?: string;
  whatsapp?: string;
  ubicacion?: string;
  voluntariado?: string;
  formularioVoluntariado?: string;
  montoMinimo?: number;
  montosUnica?: number[];
  montosMensual?: number[];
};

export type Actividad = {
  _id: string;
  titulo: string;
  slug?: string;
  fecha: string; // AAAA-MM-DD
  eje?: string;
  resumen?: string;
  portada?: ImagenSanity;
};

// Foto de una lista: _key la pone Sanity y sirve como key de React.
export type FotoGaleria = ImagenSanity & { _key: string };

export type ActividadCompleta = Actividad & {
  fotos?: FotoGaleria[];
  descripcion?: PortableTextBlock[];
};

export type Aliado = {
  _id: string;
  nombre: string;
  descripcion?: string;
  link?: string;
  logo?: ImagenSanity;
};

export type Integrante = {
  _id: string;
  nombre: string;
  rol?: string;
  bio?: string;
  foto?: ImagenSanity;
};
