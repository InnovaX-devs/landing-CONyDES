import { defineField, defineType } from "sanity";

// Estados de una suscripción (ver traducirEstadoSuscripcion en lib/mercadopago.ts).
// Las pendientes (el donante no terminó de autorizar) no se registran.
const ESTADOS = [
  { title: "Activa", value: "activa" },
  { title: "Pausada", value: "pausada" },
  { title: "Cancelada", value: "cancelada" },
  { title: "Desconocido", value: "desconocida" },
];

const formatoPesos = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

// Registro de solo lectura: lo escribe el webhook de Mercado Pago (/api/webhooks/mp), no la fundación.
// Cada cobro mensual queda además como una "Donación (registro)" de tipo mensual,
// con la misma referencia externa que la suscripción.
export const suscripcion = defineType({
  name: "suscripcion",
  title: "Donación mensual (suscripción)",
  type: "document",
  readOnly: true,
  fields: [
    defineField({ name: "estado", title: "Estado", type: "string", options: { list: ESTADOS } }),
    defineField({ name: "monto", title: "Monto por mes ($)", type: "number" }),
    defineField({ name: "email", title: "Mail del donante", type: "string" }),
    defineField({ name: "fechaAlta", title: "Fecha de alta", type: "datetime" }),
    defineField({ name: "proximoCobro", title: "Próximo cobro", type: "datetime" }),
    defineField({ name: "actualizada", title: "Último cambio", type: "datetime" }),
    defineField({ name: "mpId", title: "ID de la suscripción en Mercado Pago", type: "string" }),
    defineField({
      name: "referencia",
      title: "Referencia externa",
      type: "string",
      description: "Es la misma en los cobros mensuales de esta suscripción (Donaciones (registro)).",
    }),
  ],
  orderings: [{ title: "Más recientes", name: "fechaAltaDesc", by: [{ field: "fechaAlta", direction: "desc" }] }],
  preview: {
    select: { monto: "monto", estado: "estado", email: "email" },
    prepare({ monto, estado, email }) {
      const etiqueta = ESTADOS.find((e) => e.value === estado)?.title ?? estado ?? "Sin estado";
      return {
        title: `${typeof monto === "number" ? formatoPesos.format(monto) : "Sin monto"} por mes · ${etiqueta}`,
        subtitle: email,
      };
    },
  },
});
