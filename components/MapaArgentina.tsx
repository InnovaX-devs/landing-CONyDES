"use client";

import { useId, useState } from "react";
import {
  CONTORNO_ARGENTINA,
  CONTORNO_MALVINAS,
  MAPA_ALTO,
  MAPA_ANCHO,
  proyectar,
} from "@/lib/mapa-argentina";
import type { PuntoMapa } from "@/lib/types";

// Mapa de Argentina con los lugares donde trabaja la fundación.
// La lista es el control principal (se usa con teclado y lector de pantalla): al elegir un
// lugar se abre su descripción y se resalta en el mapa. Tocar un punto del mapa hace lo mismo.
export function MapaArgentina({ puntos }: { puntos: PuntoMapa[] }) {
  const idBase = useId();
  const [elegido, setElegido] = useState<string | null>(puntos[0]?._key ?? null);

  if (puntos.length === 0) return null;

  // El punto elegido se dibuja último para que quede por encima de los vecinos.
  const dibujados = [...puntos].sort((a, b) => Number(a._key === elegido) - Number(b._key === elegido));

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
      <ul className="space-y-3 lg:order-first">
        {puntos.map((p) => {
          const abierto = p._key === elegido;
          const idDetalle = `${idBase}-${p._key}`;
          return (
            <li
              key={p._key}
              className={`rounded-3xl border-2 bg-white shadow-[0_6px_24px_rgba(63,113,79,0.08)] transition-colors ${
                abierto ? "border-forest" : "border-transparent"
              }`}
            >
              <button
                type="button"
                aria-expanded={abierto}
                aria-controls={idDetalle}
                onClick={() => setElegido(abierto ? null : p._key)}
                className="flex w-full cursor-pointer items-start gap-4 rounded-3xl px-6 py-5 text-left focus-visible:ring-2 focus-visible:ring-peach focus-visible:outline-none"
              >
                <span
                  aria-hidden="true"
                  className={`mt-1.5 size-3.5 shrink-0 rounded-full border-2 border-forest ${abierto ? "bg-peach" : "bg-forest"}`}
                />
                <span>
                  <span className="block font-bold text-forest">{p.nombre}</span>
                  {p.detalle && <span className="mt-0.5 block text-sm text-foreground/80">{p.detalle}</span>}
                </span>
              </button>
              {abierto && (p.descripcion || p.enlace) && (
                <div id={idDetalle} className="space-y-3 px-6 pb-5 pl-[3.75rem] text-sm leading-relaxed">
                  {p.descripcion && <p className="whitespace-pre-line">{p.descripcion}</p>}
                  {p.enlace && (
                    <a
                      href={p.enlace}
                      {...(p.enlace.startsWith("#") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                      className="inline-block font-bold text-forest underline underline-offset-4 hover:text-forest/80"
                    >
                      {p.enlace.startsWith("#") ? "Ver en proyectos destacados" : "Más información"}
                    </a>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <svg
        viewBox={`0 0 ${MAPA_ANCHO} ${MAPA_ALTO}`}
        aria-hidden="true"
        className="order-first mx-auto h-auto max-h-[34rem] w-full max-w-80 lg:order-last lg:max-h-none"
      >
        <g fill="var(--leaf)" fillOpacity="0.3" stroke="var(--forest)" strokeWidth="1.3" strokeLinejoin="round">
          <path d={CONTORNO_ARGENTINA} />
          <path d={CONTORNO_MALVINAS} />
        </g>
        {/* El halo del punto elegido va detrás de todos los puntos, para no tapar a los vecinos. */}
        {puntos
          .filter((p) => p._key === elegido)
          .map((p) => {
            const { x, y } = proyectar(p.lat, p.lon);
            return <circle key={p._key} cx={x} cy={y} r="15" fill="var(--peach)" fillOpacity="0.4" />;
          })}
        {dibujados.map((p) => {
          const activo = p._key === elegido;
          const { x, y } = proyectar(p.lat, p.lon);
          return (
            <g key={p._key} onClick={() => setElegido(p._key)} className="cursor-pointer">
              <title>{p.nombre}</title>
              {/* Zona de toque más grande que el punto, para el celular. */}
              <circle cx={x} cy={y} r="9" fill="transparent" />
              <circle
                cx={x}
                cy={y}
                r={activo ? 8 : 6}
                fill={activo ? "var(--peach)" : "var(--forest)"}
                stroke={activo ? "var(--forest)" : "white"}
                strokeWidth="2"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
