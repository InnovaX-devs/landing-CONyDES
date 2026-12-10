"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { apiVersion, dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schemas";

export default defineConfig({
  name: "conydes",
  title: "CONyDES - Panel de contenido",
  basePath: "/admin",
  projectId,
  dataset,
  schema: { types: schemaTypes },
  plugins: [
    structureTool({
      // "Configuración general" es un documento único, sin lista.
      structure: (S) =>
        S.list()
          .title("Contenido")
          .items([
            S.listItem()
              .title("Configuración general")
              .id("configuracion")
              .child(S.document().schemaType("configuracion").documentId("configuracion")),
            S.divider(),
            S.documentTypeListItem("actividad").title("Actividades y novedades"),
            S.documentTypeListItem("aliado").title("Aliados"),
            S.documentTypeListItem("integrante").title("Equipo"),
            S.divider(),
            S.documentTypeListItem("donacion").title("Donaciones (registro)"),
            S.documentTypeListItem("suscripcion").title("Donaciones mensuales (suscripciones)"),
          ]),
    }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
