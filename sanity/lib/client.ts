import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId, sanityConfigured } from "../env";

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false, // el contenido se cachea en Next y se revalida por webhook
});

/**
 * Consulta a Sanity cacheada con Cache Components ('use cache').
 * Cada resultado queda etiquetado (normalmente con el _type del documento) y se
 * invalida solo cuando Sanity avisa por webhook a /api/revalidate, sin deploy nuevo.
 * Si Sanity no está configurado todavía devuelve null.
 */
export async function sanityFetch<T>(
  query: string,
  tags: string[],
  params: Record<string, string | number | boolean> = {},
): Promise<T | null> {
  "use cache";
  cacheTag(...tags);
  // En producción dura hasta que el webhook la invalide. En desarrollo no hay
  // webhook, así que se revalida a los pocos segundos (se ve el cambio al
  // segundo o tercer refresh, sin reiniciar el servidor).
  if (process.env.NODE_ENV === "development") {
    cacheLife({ stale: 30, revalidate: 2, expire: 600 });
  } else {
    cacheLife("max");
  }

  if (!sanityConfigured) return null;
  return client.fetch<T>(query, params);
}
