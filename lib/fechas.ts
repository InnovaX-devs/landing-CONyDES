// La fecha de una actividad viene como AAAA-MM-DD: se formatea en UTC para que no se corra un día.
export const formatoFecha = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
