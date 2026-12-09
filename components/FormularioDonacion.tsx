"use client";

import { useId, useState } from "react";
import { formatoPesos, validarMonto } from "@/lib/donaciones";

// Formulario de donación única: montos sugeridos y monto mínimo (los dos del panel) + monto libre.
// Al enviar, /api/donar crea el pago y se redirige al donante a Mercado Pago.
export function FormularioDonacion({ montos, minimo }: { montos: number[]; minimo: number }) {
  const idOtro = useId();
  const idError = useId();
  // Arranca con el monto sugerido del medio (o en "otro monto" si no hay sugeridos).
  const [elegido, setElegido] = useState<number | "otro">(montos[Math.floor(montos.length / 2)] ?? "otro");
  const [otro, setOtro] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const montoActual = elegido === "otro" ? Number(otro) || 0 : elegido;

  async function donar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const validacion = validarMonto(elegido === "otro" ? otro : elegido, minimo);
    if ("error" in validacion) {
      setError(validacion.error);
      return;
    }

    setError(null);
    setEnviando(true);
    try {
      const res = await fetch("/api/donar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo: "unica", monto: validacion.monto }),
      });
      const datos: { url?: string; error?: string } = await res.json().catch(() => ({}));
      if (!res.ok || !datos.url) {
        throw new Error(datos.error ?? "No pudimos iniciar el pago. Probá de nuevo.");
      }
      // No se vuelve a habilitar el botón: el navegador ya se va a Mercado Pago.
      window.location.assign(datos.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos iniciar el pago. Probá de nuevo.");
      setEnviando(false);
    }
  }

  const pastilla =
    "cursor-pointer rounded-full border-2 px-5 py-2.5 text-center font-semibold transition has-[:checked]:border-forest has-[:checked]:bg-forest has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-peach";

  return (
    <form onSubmit={donar} className="space-y-6 text-left" aria-describedby={error ? idError : undefined}>
      <fieldset>
        <legend className="mb-3 font-semibold">Elegí el monto</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {montos.map((m) => (
            <label key={m} className={`${pastilla} border-forest/40 text-forest hover:border-forest`}>
              <input
                type="radio"
                name="monto"
                value={m}
                checked={elegido === m}
                onChange={() => setElegido(m)}
                className="sr-only"
              />
              {formatoPesos.format(m)}
            </label>
          ))}
          <label className={`${pastilla} border-forest/40 text-forest hover:border-forest`}>
            <input
              type="radio"
              name="monto"
              value="otro"
              checked={elegido === "otro"}
              onChange={() => setElegido("otro")}
              className="sr-only"
            />
            Otro monto
          </label>
        </div>
      </fieldset>

      {elegido === "otro" && (
        <div>
          <label htmlFor={idOtro} className="mb-2 block font-semibold">
            Monto en pesos
          </label>
          <div className="flex items-center rounded-2xl border-2 border-forest/40 bg-white px-4 focus-within:border-forest">
            <span className="text-foreground/60" aria-hidden="true">
              $
            </span>
            <input
              id={idOtro}
              type="number"
              inputMode="numeric"
              min={minimo}
              step={1}
              value={otro}
              onChange={(e) => setOtro(e.target.value)}
              placeholder={String(minimo)}
              className="w-full bg-transparent px-2 py-3 text-lg outline-none"
              autoFocus={montos.length > 0}
            />
          </div>
          <p className="mt-1 text-sm text-foreground/70">Mínimo {formatoPesos.format(minimo)}.</p>
        </div>
      )}

      {error && (
        <p id={idError} role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="w-full rounded-full bg-peach px-7 py-3.5 text-lg font-semibold text-foreground shadow-sm transition hover:bg-peach/85 disabled:cursor-wait disabled:opacity-70"
      >
        {enviando
          ? "Te llevamos a Mercado Pago…"
          : montoActual > 0
            ? `Donar ${formatoPesos.format(montoActual)}`
            : "Donar"}
      </button>

      <p className="text-center text-sm text-foreground/70">
        El pago se hace en Mercado Pago, de forma segura. La fundación no ve ni guarda los datos de tu tarjeta.
      </p>
    </form>
  );
}
