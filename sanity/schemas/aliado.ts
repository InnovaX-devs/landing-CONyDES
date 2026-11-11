import { defineField, defineType } from "sanity";

export const aliado = defineType({
  name: "aliado",
  title: "Aliado",
  type: "document",
  fields: [
    defineField({ name: "nombre", title: "Nombre", type: "string", validation: (r) => r.required() }),
    defineField({ name: "logo", title: "Logo o foto", type: "image", options: { hotspot: true } }),
    defineField({ name: "descripcion", title: "Descripción", type: "text", rows: 3 }),
    defineField({ name: "link", title: "Link (web o Instagram)", type: "url" }),
    defineField({ name: "orden", title: "Orden", type: "number", description: "Número menor = aparece primero" }),
  ],
  orderings: [{ title: "Orden", name: "orden", by: [{ field: "orden", direction: "asc" }] }],
  preview: { select: { title: "nombre", media: "logo" } },
});
