import { defineField, defineType } from "sanity";
import { EJES } from "../../lib/ejes";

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
    { name: "ejes", title: "Ejes de trabajo" },
    { name: "contacto", title: "Contacto y voluntariado" },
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

    // Ejes de trabajo: un texto por eje (los ejes en sí son fijos, ver lib/ejes.ts).
    ...EJES.map((eje) =>
      defineField({
        name: eje.campo,
        title: eje.title,
        type: "text",
        rows: 4,
        group: "ejes",
        description: `Qué hace la fundación en ${eje.title.toLowerCase()}. Se muestra en la página Ejes de trabajo.`,
      }),
    ),

    // Contacto y voluntariado
    defineField({
      name: "email",
      title: "Mail de contacto",
      type: "string",
      group: "contacto",
      validation: (r) => r.email().error("Tiene que ser un mail válido."),
    }),
    defineField({ name: "instagram", title: "Instagram (link)", type: "url", group: "contacto" }),
    defineField({
      name: "whatsapp",
      title: "WhatsApp",
      type: "string",
      group: "contacto",
      description: "Opcional. Número con código de país y de área, sin 0 ni 15. Ej.: 5493584123456.",
      validation: (r) => r.regex(/^\d{10,15}$/, { name: "solo números" }).error("Solo números, entre 10 y 15 dígitos."),
    }),
    defineField({
      name: "ubicacion",
      title: "Ubicación",
      type: "string",
      group: "contacto",
      description: "Opcional. Ej.: Río Cuarto, Córdoba.",
    }),
    defineField({
      name: "voluntariado",
      title: "Voluntariado (texto)",
      type: "text",
      rows: 4,
      group: "contacto",
      description: "Cómo se puede sumar alguien como voluntario/a: qué tareas hay, qué se necesita.",
    }),
    defineField({
      name: "formularioVoluntariado",
      title: "Formulario de voluntariado (link)",
      type: "url",
      group: "contacto",
      description:
        "Opcional. Link a un formulario externo (por ejemplo, Google Forms). Si se deja vacío, el botón abre un mail.",
    }),

    // Donaciones
    defineField({
      name: "montosUnica",
      title: "Montos sugeridos - donación única ($)",
      type: "array",
      group: "donaciones",
      description:
        "Botones de monto en la página Doná (en pesos, sin puntos). Lo ideal son 3 a 5 montos. Mínimo $1.000: los menores no se muestran. El donante también puede escribir otro monto.",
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
