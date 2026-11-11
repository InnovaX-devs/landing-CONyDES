import { defineField, defineType } from "sanity";

export const EJES = [
  { title: "Investigación", value: "investigacion" },
  { title: "Educación ambiental", value: "educacion" },
  { title: "Acción territorial", value: "accion-territorial" },
];

export const actividad = defineType({
  name: "actividad",
  title: "Actividad / Novedad",
  type: "document",
  fields: [
    defineField({ name: "titulo", title: "Título", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Dirección (URL)",
      type: "slug",
      options: { source: "titulo", maxLength: 80 },
      validation: (r) => r.required(),
    }),
    defineField({ name: "fecha", title: "Fecha", type: "date", validation: (r) => r.required() }),
    defineField({
      name: "eje",
      title: "Eje de trabajo",
      type: "string",
      options: { list: EJES, layout: "radio" },
    }),
    defineField({
      name: "portada",
      title: "Foto de portada",
      type: "image",
      options: { hotspot: true },
      fields: [defineField({ name: "alt", title: "Descripción de la foto", type: "string" })],
    }),
    defineField({
      name: "fotos",
      title: "Más fotos",
      type: "array",
      of: [{ type: "image", options: { hotspot: true } }],
    }),
    defineField({ name: "resumen", title: "Resumen corto", type: "text", rows: 3 }),
    defineField({
      name: "descripcion",
      title: "Descripción completa",
      type: "array",
      of: [{ type: "block" }],
    }),
  ],
  orderings: [{ title: "Fecha (más nueva primero)", name: "fechaDesc", by: [{ field: "fecha", direction: "desc" }] }],
  preview: { select: { title: "titulo", subtitle: "fecha", media: "portada" } },
});
