// Formas decorativas inspiradas en las piezas de Instagram de la fundación:
// manchas orgánicas en las esquinas y los "rayitos" durazno sobre los títulos.

const FORMAS = {
  a: "M44.7,-58.6C57.1,-48.4,66,-34.1,70.3,-18.2C74.6,-2.3,74.3,15.2,66.9,28.9C59.5,42.6,45,52.5,29.5,59.7C14,66.9,-2.5,71.4,-19.3,68.7C-36.1,66,-53.2,56.1,-63.4,41.3C-73.6,26.5,-76.9,6.8,-72.6,-10.6C-68.3,-28,-56.4,-43.1,-42.1,-53.1C-27.8,-63.1,-11.1,-68,3.4,-72.1C17.9,-76.2,32.3,-68.8,44.7,-58.6Z",
  b: "M38.9,-49.5C50.7,-37.8,60.2,-25.3,64.1,-10.4C68,4.5,66.3,21.8,57.6,34.2C48.9,46.6,33.2,54.1,16.4,60.9C-0.4,67.7,-18.3,73.8,-32.8,68.4C-47.3,63,-58.4,46.1,-64.9,28.2C-71.4,10.3,-73.3,-8.6,-66.4,-23.6C-59.5,-38.6,-43.8,-49.7,-28.6,-60.4C-13.4,-71.1,1.3,-81.4,14.4,-78.3C27.5,-75.2,27.1,-61.2,38.9,-49.5Z",
};

export function Mancha({
  forma = "a",
  color = "peach",
  className = "",
}: {
  forma?: keyof typeof FORMAS;
  color?: "peach" | "leaf";
  className?: string;
}) {
  return (
    <svg
      viewBox="-80 -80 160 160"
      aria-hidden="true"
      className={`pointer-events-none absolute ${color === "peach" ? "text-peach" : "text-leaf"} ${className}`}
    >
      <path d={FORMAS[forma]} fill="currentColor" />
    </svg>
  );
}

export function Rayitos({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 20" aria-hidden="true" className={`h-5 w-10 text-peach ${className}`}>
      <g stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <line x1="8" y1="17" x2="4" y2="7" />
        <line x1="20" y1="15" x2="20" y2="3" />
        <line x1="32" y1="17" x2="36" y2="7" />
      </g>
    </svg>
  );
}

// Título de sección con los rayitos arriba, como en las historias.
export function TituloSeccion({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <Rayitos />
      <h2 id={id} className="mt-1 font-display text-4xl font-extrabold text-forest sm:text-5xl">
        {children}
      </h2>
    </div>
  );
}
