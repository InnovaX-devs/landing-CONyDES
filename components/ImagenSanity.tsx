import Image from "next/image";
import type { ImagenSanity as Img } from "@/lib/types";
import { urlFor } from "@/sanity/lib/image";

// Foto de Sanity que ocupa todo su contenedor (el padre debe ser relative y tener alto).
// Usa el "punto de interés" (hotspot) marcado en el panel para decidir qué parte
// de la foto queda visible cuando se recorta.
export function FotoSanity({
  imagen,
  alt,
  sizes,
  ancho = 1600,
  className = "",
  eager = false,
}: {
  imagen: Img;
  alt: string;
  sizes: string;
  ancho?: number;
  className?: string;
  eager?: boolean;
}) {
  const x = imagen.hotspot?.x ?? 0.5;
  const y = imagen.hotspot?.y ?? 0.5;
  return (
    <Image
      src={urlFor(imagen).width(ancho).auto("format").url()}
      alt={imagen.alt || alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : undefined}
      fetchPriority={eager ? "high" : undefined}
      className={`object-cover ${className}`}
      style={{ objectPosition: `${x * 100}% ${y * 100}%` }}
    />
  );
}
