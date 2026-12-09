import { PortableText, type PortableTextBlock, type PortableTextComponents } from "next-sanity";

// Texto con formato cargado en /admin (títulos, listas, citas, links).
// Tailwind quita los estilos por defecto de h2, ul, etc., así que se definen acá.
const componentes: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="leading-relaxed">{children}</p>,
    h1: ({ children }) => <h2 className="pt-4 font-display text-3xl font-bold text-forest">{children}</h2>,
    h2: ({ children }) => <h2 className="pt-4 font-display text-2xl font-bold text-forest">{children}</h2>,
    h3: ({ children }) => <h3 className="pt-2 text-xl font-semibold text-forest">{children}</h3>,
    h4: ({ children }) => <h4 className="pt-2 text-lg font-semibold">{children}</h4>,
    h5: ({ children }) => <h5 className="font-semibold">{children}</h5>,
    h6: ({ children }) => <h6 className="font-semibold">{children}</h6>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-peach pl-4 text-foreground/80 italic">{children}</blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="list-disc space-y-1 pl-6">{children}</ul>,
    number: ({ children }) => <ol className="list-decimal space-y-1 pl-6">{children}</ol>,
  },
  marks: {
    link: ({ children, value }) => {
      const href: string = value?.href ?? "#";
      const externo = /^https?:\/\//.test(href);
      return (
        <a
          href={href}
          className="font-semibold text-forest underline underline-offset-4"
          {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {children}
        </a>
      );
    },
  },
};

export function TextoEnriquecido({ value }: { value: PortableTextBlock[] }) {
  return (
    <div className="space-y-4">
      <PortableText value={value} components={componentes} />
    </div>
  );
}
