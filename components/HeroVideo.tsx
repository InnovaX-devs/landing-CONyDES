"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefiereMenosMovimiento } from "@/lib/menos-movimiento";

// Video de fondo de la portada. Va encima de la foto: mientras carga (o si falla, o si la
// persona pidió menos movimiento) se ve la foto, y cuando está listo aparece con un fundido.
// El padre debe ser relative.
export function HeroVideo({ url }: { url: string }) {
  const menosMovimiento = usePrefiereMenosMovimiento();
  const video = useRef<HTMLVideoElement>(null);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    // Algunos navegadores no arrancan el autoplay si "muted" se aplica tarde.
    el.muted = true;
    el.play().catch(() => {});
  }, [menosMovimiento]);

  if (menosMovimiento) return null;

  return (
    <video
      ref={video}
      src={url}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
      tabIndex={-1}
      onCanPlay={() => setListo(true)}
      className={`absolute inset-0 -z-20 size-full object-cover transition-opacity duration-700 ${listo ? "opacity-100" : "opacity-0"}`}
    />
  );
}
