// Aviso para el equipo de desarrollo: marca dónde falta cargar contenido en /admin.
// En producción no se muestra nada (la sección vacía simplemente no aparece),
// así nunca se publica texto institucional inventado.
export function Pendiente({ campo, seccion = "Configuración general" }: { campo: string; seccion?: string }) {
  if (process.env.NODE_ENV !== "development") return null;
  return (
    <p className="rounded-xl border-2 border-dashed border-peach/70 px-4 py-3 text-sm text-foreground/70">
      Pendiente: completar <strong>{campo}</strong> en /admin → {seccion}.
    </p>
  );
}
