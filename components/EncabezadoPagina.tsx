import { Mancha } from "./Decoracion";

// Encabezado de las páginas internas: título grande con las manchas de la marca,
// igual al de La Fundación. children va debajo del título (bajada, avisos, etc.).
export function EncabezadoPagina({
  titulo,
  antetitulo,
  children,
}: {
  titulo: string;
  antetitulo?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden px-6 pt-16 pb-12">
      <Mancha forma="a" color="leaf" className="-top-20 -left-20 -z-10 size-56 opacity-70" />
      <Mancha forma="b" color="peach" className="-top-16 -right-16 -z-10 size-48 opacity-70" />
      <div className="mx-auto max-w-3xl text-center">
        {antetitulo && <p className="mb-3 text-sm font-semibold text-forest">{antetitulo}</p>}
        <h1 className="font-display text-4xl font-bold text-forest sm:text-5xl">{titulo}</h1>
        {children}
      </div>
    </section>
  );
}
