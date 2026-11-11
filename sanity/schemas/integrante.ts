import { defineField, defineType } from "sanity";

export const integrante = defineType({
  name: "integrante",
  title: "Integrante del equipo",
  type: "document",
  fields: [
    defineField({ name: "nombre", title: "Nombre", type: "string", validation: (r) => r.required() }),
    defineField({ name: "rol", title: "Rol", type: "string" }),
    defineField({ name: "foto", title: "Foto", type: "image", options: { hotspot: true } }),
    defineField({ name: "bio", title: "Presentación breve", type: "text", rows: 3 }),
    defineField({ name: "orden", title: "Orden", type: "number" }),
  ],
  preview: { select: { title: "nombre", subtitle: "rol", media: "foto" } },
});
