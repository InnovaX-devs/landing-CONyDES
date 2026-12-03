export const EJES = [
  { title: "Investigación", value: "investigacion" },
  { title: "Educación ambiental", value: "educacion" },
  { title: "Acción territorial", value: "accion-territorial" },
];

export function nombreEje(valor?: string) {
  return EJES.find((e) => e.value === valor)?.title;
}
