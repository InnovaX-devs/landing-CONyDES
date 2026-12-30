// Reglas de las donaciones, compartidas entre el formulario (navegador), /api/donar (servidor)
// y el panel (validación de Sanity). El servidor vuelve a validar todo: lo que llega del
// navegador no es confiable.

// El mínimo lo define la fundación en el panel (Configuración general → Donaciones).
// Si no lo cargó, se usa este. Sirve para que la comisión de Mercado Pago no se coma
// casi toda la donación.
export const MONTO_MINIMO_POR_DEFECTO = 1_000;
// Piso del mínimo que se puede cargar en el panel (evita, por ejemplo, un mínimo de $1).
export const MONTO_MINIMO_PERMITIDO = 100;
// Tope fijo por seguridad (un error de tipeo no puede generar un pago enorme).
export const MONTO_MAXIMO = 5_000_000;

export const formatoPesos = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

// Mínimo a aplicar: el del panel si es válido; si no, el valor por defecto.
export function minimoEfectivo(minimoPanel?: number | null) {
  return typeof minimoPanel === "number" &&
    Number.isInteger(minimoPanel) &&
    minimoPanel >= MONTO_MINIMO_PERMITIDO &&
    minimoPanel <= MONTO_MAXIMO
    ? minimoPanel
    : MONTO_MINIMO_POR_DEFECTO;
}

// Costo de un plantín nativo cargado en el panel (opcional). Si no está cargado, o no es un
// monto válido, no se muestran equivalencias: así no se afirma nada que la fundación no confirmó.
export function precioPlantinEfectivo(valor?: number | null) {
  return typeof valor === "number" &&
    Number.isInteger(valor) &&
    valor >= MONTO_MINIMO_PERMITIDO &&
    valor <= MONTO_MAXIMO
    ? valor
    : undefined;
}

// Cuántos plantines nativos equivale un aporte (solo enteros: no se cuentan plantines a medias).
export function plantinesPorMonto(monto: number, precio: number) {
  return Math.floor(monto / precio);
}

// Devuelve el monto como número entero, o un mensaje de error para mostrar.
export function validarMonto(valor: unknown, minimo: number): { monto: number } | { error: string } {
  const monto = typeof valor === "string" && valor.trim() !== "" ? Number(valor) : valor;
  if (typeof monto !== "number" || !Number.isFinite(monto)) {
    return { error: "Ingresá un monto válido." };
  }
  if (!Number.isInteger(monto)) {
    return { error: "Ingresá un monto en pesos, sin centavos." };
  }
  if (monto < minimo) {
    return { error: `El monto mínimo es ${formatoPesos.format(minimo)}.` };
  }
  if (monto > MONTO_MAXIMO) {
    return { error: `El monto máximo es ${formatoPesos.format(MONTO_MAXIMO)}.` };
  }
  return { monto };
}

// Montos sugeridos cargados en el panel: se descartan los repetidos y los que quedan fuera de los límites.
export function montosValidos(montos: number[] | undefined, minimo: number) {
  return [...new Set(montos ?? [])].filter((m) => "monto" in validarMonto(m, minimo)).sort((a, b) => a - b);
}

// Mail del donante (Mercado Pago lo pide para la donación mensual). Devuelve el mail limpio o un error.
export function validarEmail(valor: unknown): { email: string } | { error: string } {
  const email = typeof valor === "string" ? valor.trim().toLowerCase() : "";
  if (email === "") {
    return { error: "Ingresá tu mail." };
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Ingresá un mail válido." };
  }
  return { email };
}
