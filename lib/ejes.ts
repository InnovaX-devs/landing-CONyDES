// Ejes de trabajo de la fundación. Son fijos (los define el estatuto), así que
// viven en el código; lo que la fundación edita en /admin es la descripción de cada uno.
// - value: lo que se guarda en cada actividad y la dirección de la página (/ejes/<value>).
// - campo: nombre del campo de "Configuración general → Ejes de trabajo" con su descripción
//   (Sanity no acepta guiones en nombres de campo, por eso no se reutiliza value).
export const EJES = [
  { title: "Investigación", value: "investigacion", campo: "ejeInvestigacion" },
  { title: "Educación ambiental", value: "educacion", campo: "ejeEducacion" },
  { title: "Acción territorial", value: "accion-territorial", campo: "ejeAccionTerritorial" },
] as const;

export type Eje = (typeof EJES)[number];

export function buscarEje(valor?: string): Eje | undefined {
  return EJES.find((e) => e.value === valor);
}

export function nombreEje(valor?: string) {
  return buscarEje(valor)?.title;
}
