import { defineField, defineType } from "sanity";

// Registro de solo lectura: lo escribe el webhook de Mercado Pago, no la fundación.
export const donacion = defineType({
  name: "donacion",
  title: "Donación (registro)",
  type: "document",
  readOnly: true,
  fields: [
    defineField({ name: "tipo", title: "Tipo", type: "string", options: { list: ["unica", "mensual"] } }),
    defineField({ name: "monto", title: "Monto ($)", type: "number" }),
    defineField({ name: "estado", title: "Estado", type: "string" }),
    defineField({ name: "mpId", title: "ID en Mercado Pago", type: "string" }),
    defineField({ name: "email", title: "Mail del donante", type: "string" }),
    defineField({ name: "fecha", title: "Fecha", type: "datetime" }),
  ],
  preview: { select: { title: "monto", subtitle: "estado" } },
});
