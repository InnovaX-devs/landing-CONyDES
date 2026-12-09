import { defineField, defineType } from "sanity";

// Estados de un pago de Mercado Pago (se guardan tal cual los devuelve la API).
const ESTADOS = [
  { title: "Aprobado", value: "approved" },
  { title: "Pendiente", value: "pending" },
  { title: "En proceso", value: "in_process" },
  { title: "Autorizado", value: "authorized" },
  { title: "En mediación", value: "in_mediation" },
  { title: "Rechazado", value: "rejected" },
  { title: "Cancelado", value: "cancelled" },
  { title: "Devuelto", value: "refunded" },
  { title: "Contracargo", value: "charged_back" },
];

const formatoPesos = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

// Registro de solo lectura: lo escribe el webhook de Mercado Pago (/api/webhooks/mp), no la fundación.
export const donacion = defineType({
  name: "donacion",
  title: "Donación (registro)",
  type: "document",
  readOnly: true,
  fields: [
    defineField({
      name: "tipo",
      title: "Tipo",
      type: "string",
      options: {
        list: [
          { title: "Única", value: "unica" },
          { title: "Mensual", value: "mensual" },
        ],
      },
    }),
    defineField({ name: "monto", title: "Monto ($)", type: "number" }),
    defineField({ name: "estado", title: "Estado", type: "string", options: { list: ESTADOS } }),
    defineField({ name: "mpId", title: "ID del pago en Mercado Pago", type: "string" }),
    defineField({ name: "referencia", title: "Referencia externa", type: "string" }),
    defineField({ name: "email", title: "Mail del donante", type: "string" }),
    defineField({ name: "fecha", title: "Fecha", type: "datetime" }),
  ],
  orderings: [{ title: "Más recientes", name: "fechaDesc", by: [{ field: "fecha", direction: "desc" }] }],
  preview: {
    select: { monto: "monto", estado: "estado", tipo: "tipo", fecha: "fecha" },
    prepare({ monto, estado, tipo, fecha }) {
      const etiqueta = ESTADOS.find((e) => e.value === estado)?.title ?? estado ?? "Sin estado";
      return {
        title: `${typeof monto === "number" ? formatoPesos.format(monto) : "Sin monto"} · ${tipo === "mensual" ? "Mensual" : "Única"}`,
        subtitle: `${etiqueta}${fecha ? ` · ${new Date(fecha).toLocaleDateString("es-AR")}` : ""}`,
      };
    },
  },
});
