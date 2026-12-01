export type Configuracion = {
  nombre?: string;
  lema?: string;
  email?: string;
  instagram?: string;
  montosUnica?: number[];
  montosMensual?: number[];
};

// Imagen de Sanity tal como la devuelve una query (se pasa a urlFor()).
export type ImagenSanity = {
  asset?: { _ref: string };
  alt?: string;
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
