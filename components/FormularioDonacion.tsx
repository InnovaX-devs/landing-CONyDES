"use client";

import { useId, useState } from "react";
import { formatoPesos, plantinesPorMonto, validarEmail, validarMonto } from "@/lib/donaciones";

type Tipo = "unica" | "mensual";

// Monto sugerido del medio (o "otro monto" si no hay sugeridos).
function montoInicial(montos: number[]): number | "otro" {
  return montos[Math.floor(montos.length / 2)] ?? "otro";
}

// Formulario de donación: única o mensual, montos sugeridos y monto mínimo (del panel) + monto libre.
// Al enviar, /api/donar crea el pago o la suscripción y se redirige al donante a Mercado Pago.
export function FormularioDonacion({
  montosUnica,
  montosMensual,
  minimo,
  precioPlantin,
}: {
  montosUnica: number[];
  montosMensual: number[];
  minimo: number;
  // Costo de un plantín nativo (del panel). Si no viene, no se muestra la equivalencia.
  precioPlantin?: number;
}) {
  const idOtro = useId();
  const idEmail = useId();
  const idError = useId();
  const [tipo, setTipo] = useState<Tipo>("unica");
  const montos = tipo === "unica" ? montosUnica : montosMensual;
  const [elegido, setElegido] = useState<number | "otro">(montoInicial(montosUnica));
  const [otro, setOtro] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const montoActual = elegido === "otro" ? Number(otro) || 0 : elegido;
  const plantines = precioPlantin ? plantinesPorMonto(montoActual, precioPlantin) : 0;

  function cambiarTipo(nuevo: Tipo) {
    setTipo(nuevo);
    setElegido(montoInicial(nuevo === "unica" ? montosUnica : montosMensual));
    setError(null);
  }

  async function donar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const validacion = validarMonto(elegido === "otro" ? otro : elegido, minimo);
    if ("error" in validacion) {
      setError(validacion.error);
      return;
    }
    let emailValido: string | undefined;
    if (tipo === "mensual") {
      const validacionEmail = validarEmail(email);
      if ("error" in validacionEmail) {
        setError(validacionEmail.error);
        return;
      }
      emailValido = validacionEmail.email;
    }

    setError(null);
    setEnviando(true);
    try {
      const res = await fetch("/api/donar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo, monto: validacion.monto, email: emailValido }),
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
        <legend className="mb-3 font-semibold">¿Cada cuánto querés donar?</legend>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ["unica", "Una vez"],
              ["mensual", "Todos los meses"],
            ] as const
          ).map(([valor, texto]) => (
            <label key={valor} className={`${pastilla} border-forest/40 text-forest hover:border-forest`}>
              <input
                type="radio"
                name="tipo"
                value={valor}
                checked={tipo === valor}
                onChange={() => cambiarTipo(valor)}
                className="sr-only"
              />
              {texto}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 font-semibold">Elegí el monto{tipo === "mensual" && " por mes"}</legend>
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

      {precioPlantin && (
        <div aria-live="polite">
          {plantines > 0 && (
            <p className="rounded-2xl bg-leaf/15 px-4 py-3 text-sm font-semibold text-forest">
              Tu aporte equivale a {plantines} {plantines === 1 ? "plantín nativo" : "plantines nativos"}
              {tipo === "mensual" && " por mes"}.
            </p>
          )}
        </div>
      )}

      {tipo === "mensual" && (
        <div>
          <label htmlFor={idEmail} className="mb-2 block font-semibold">
            Tu mail de Mercado Pago
          </label>
          <input
            id={idEmail}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nombre@ejemplo.com"
            className="w-full rounded-2xl border-2 border-forest/40 bg-white px-4 py-3 text-lg outline-none focus:border-forest"
          />
          <p className="mt-1 text-sm text-foreground/70">
            Tiene que ser el mail con el que entrás a Mercado Pago: ahí vas a cargar la tarjeta.
          </p>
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
            ? `Donar ${formatoPesos.format(montoActual)}${tipo === "mensual" ? " por mes" : ""}`
            : "Donar"}
      </button>

      <p className="text-center text-sm text-foreground/70">
        El pago se hace en Mercado Pago, de forma segura. La fundación no ve ni guarda los datos de tu tarjeta.
        {tipo === "mensual" &&
          " Mercado Pago te cobra el mismo monto todos los meses, y podés pausar o cancelar la donación cuando quieras desde tu cuenta (Perfil → Suscripciones)."}
      </p>
    </form>
  );
}
