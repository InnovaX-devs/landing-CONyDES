"use client";

import { useEffect, useState } from "react";
import { usePrefiereMenosMovimiento } from "@/lib/menos-movimiento";

// Frases de la portada que se van alternando con un fundido. Todas ocupan el mismo lugar
// (por eso el alto no salta) y solo la visible se lee con lector de pantalla.
// Con "menos movimiento" activado se muestra la primera y no rota.
export function LemasRotativos({ lemas, cadaMs = 6500 }: { lemas: string[]; cadaMs?: number }) {
  const menosMovimiento = usePrefiereMenosMovimiento();
  const [indice, setIndice] = useState(0);

  useEffect(() => {
    if (menosMovimiento || lemas.length < 2) return;
    const id = setInterval(() => setIndice((i) => i + 1), cadaMs);
    return () => clearInterval(id);
  }, [menosMovimiento, lemas.length, cadaMs]);

  const visible = menosMovimiento ? 0 : indice % lemas.length;

  return (
    <span className="grid">
      {lemas.map((lema, i) => (
        <span
          key={i}
          aria-hidden={i !== visible}
          className={`col-start-1 row-start-1 transition-opacity duration-700 motion-reduce:transition-none ${
            i === visible ? "opacity-100" : "pointer-events-none opacity-0 select-none"
          }`}
        >
          {lema}
        </span>
      ))}
    </span>
  );
}
