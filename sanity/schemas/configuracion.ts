import { defineField, defineType } from "sanity";

export const configuracion = defineType({
  name: "configuracion",
  title: "Configuración general",
  type: "document",
  fields: [
    defineField({ name: "nombre", title: "Nombre de la fundación", type: "string" }),
    defineField({ name: "lema", title: "Frase principal del inicio", type: "string" }),
    defineField({ name: "logo", title: "Logo", type: "image" }),
    defineField({ name: "heroImagen", title: "Foto principal del inicio", type: "image", options: { hotspot: true } }),
    defineField({ name: "email", title: "Mail de contacto", type: "string" }),
    defineField({ name: "instagram", title: "Instagram (link)", type: "url" }),
    defineField({
      name: "montosUnica",
      title: "Montos sugeridos - donación única ($)",
      type: "array",
      of: [{ type: "number" }],
    }),
    defineField({
      name: "montosMensual",
      title: "Montos sugeridos - donación mensual ($)",
      type: "array",
      of: [{ type: "number" }],
    }),
  ],
  preview: { prepare: () => ({ title: "Configuración general" }) },
});
