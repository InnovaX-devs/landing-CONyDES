// Reglas de las donaciones, compartidas entre el formulario (navegador) y /api/donar (servidor).
// El servidor vuelve a validar todo: lo que llega del navegador no es confiable.

// Límites en pesos. El mínimo evita pagos de prueba de $1 y que la comisión
// de Mercado Pago se coma casi toda la donación.
export const MONTO_MINIMO = 1_000;
export const MONTO_MAXIMO = 5_000_000;

export const formatoPesos = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

// Devuelve el monto como número entero, o un mensaje de error para mostrar.
export function validarMonto(valor: unknown): { monto: number } | { error: string } {
  const monto = typeof valor === "string" ? Number(valor) : valor;
  if (typeof monto !== "number" || !Number.isFinite(monto)) {
    return { error: "Ingresá un monto válido." };
  }
  if (!Number.isInteger(monto)) {
    return { error: "Ingresá un monto en pesos, sin centavos." };
  }
  if (monto < MONTO_MINIMO) {
    return { error: `El monto mínimo es ${formatoPesos.format(MONTO_MINIMO)}.` };
  }
  if (monto > MONTO_MAXIMO) {
    return { error: `El monto máximo es ${formatoPesos.format(MONTO_MAXIMO)}.` };
  }
  return { monto };
}

// Montos sugeridos cargados en el panel: se descartan los que quedan fuera de los límites.
export function montosValidos(montos?: number[]) {
  return [...new Set(montos ?? [])].filter((m) => "monto" in validarMonto(m)).sort((a, b) => a - b);
}
