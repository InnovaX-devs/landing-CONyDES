import { defineField, defineType } from "sanity";

// Campos de foto con texto alternativo (para lectores de pantalla y Google).
const alt = defineField({
  name: "alt",
  title: "Descripción de la foto",
  type: "string",
  description: "Qué se ve en la foto, en una frase. Ej.: Monte nativo al atardecer.",
});

export const configuracion = defineType({
  name: "configuracion",
  title: "Configuración general",
  type: "document",
  groups: [
    { name: "inicio", title: "Inicio", default: true },
    { name: "fundacion", title: "La Fundación" },
    { name: "contacto", title: "Contacto" },
    { name: "donaciones", title: "Donaciones" },
  ],
  fields: [
    // Inicio
    defineField({ name: "nombre", title: "Nombre de la fundación", type: "string", group: "inicio" }),
    defineField({ name: "lema", title: "Frase principal del inicio", type: "string", group: "inicio" }),
    defineField({
      name: "heroImagen",
      title: "Foto principal del inicio",
      type: "image",
      group: "inicio",
      description: "Foto horizontal y grande (mínimo 1920 px de ancho). El texto va encima, a la izquierda.",
      options: { hotspot: true },
      fields: [alt],
    }),
    defineField({
      name: "presentacion",
      title: "Quiénes somos (texto corto)",
      type: "text",
      rows: 4,
      group: ["inicio", "fundacion"],
      description: "Dos o tres oraciones. Se muestra en el inicio y al principio de La Fundación.",
    }),

    // La Fundación
    defineField({ name: "mision", title: "Misión", type: "text", rows: 4, group: "fundacion" }),
    defineField({ name: "vision", title: "Visión", type: "text", rows: 4, group: "fundacion" }),
    defineField({
      name: "historia",
      title: "Nuestra historia",
      type: "array",
      group: "fundacion",
      of: [{ type: "block", styles: [{ title: "Normal", value: "normal" }], lists: [] }],
    }),
    defineField({
      name: "fotoFundacion",
      title: "Foto de La Fundación",
      type: "image",
      group: "fundacion",
      description: "Opcional. Se muestra junto a la historia (por ejemplo, el equipo en el territorio).",
      options: { hotspot: true },
      fields: [alt],
    }),

    // Contacto
    defineField({ name: "email", title: "Mail de contacto", type: "string", group: "contacto" }),
    defineField({ name: "instagram", title: "Instagram (link)", type: "url", group: "contacto" }),

    // Donaciones
    defineField({
      name: "montosUnica",
      title: "Montos sugeridos - donación única ($)",
      type: "array",
      group: "donaciones",
      of: [{ type: "number" }],
    }),
    defineField({
      name: "montosMensual",
      title: "Montos sugeridos - donación mensual ($)",
      type: "array",
      group: "donaciones",
      of: [{ type: "number" }],
    }),

    // El logo del sitio es fijo (public/marca). Se oculta para no confundir;
    // se mantiene el campo para no perder lo que ya se haya cargado.
    defineField({ name: "logo", title: "Logo", type: "image", hidden: true }),
  ],
  preview: { prepare: () => ({ title: "Configuración general" }) },
});
