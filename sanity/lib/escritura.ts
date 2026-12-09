import { client } from "./client";
import { sanityConfigured } from "../env";

// Cliente de Sanity con permiso de escritura. Solo para el servidor (webhooks):
// SANITY_API_WRITE_TOKEN nunca tiene que llegar al navegador.
// El token se crea en sanity.io/manage → API → Tokens, con permiso "Editor".
const token = process.env.SANITY_API_WRITE_TOKEN;

export const escrituraConfigurada = sanityConfigured && Boolean(token);

export const writeClient = client.withConfig({ token, useCdn: false });
