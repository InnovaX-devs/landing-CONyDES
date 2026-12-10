# Sitio web Fundación CONyDES

Sitio institucional autoadministrable con donaciones online para la Fundación Conservación y Desarrollo (CONyDES), Río Cuarto, Córdoba. 

## Alcance (lo que se prometió en el presupuesto)

- Secciones: Inicio, La Fundación, Ejes de trabajo (Investigación, Educación, Acción territorial), Actividades y novedades, Aliados, Doná, Contacto y Voluntariado.
- Panel para que la fundación edite textos, fotos, actividades y aliados, con vista previa e historial.
- Donación única con Mercado Pago.
- Donación mensual con Mercado Pago (suscripción con tarjeta, cancelable por el donante).
- Montos sugeridos editables desde el panel, más monto libre.
- Dominio, SEO básico y capacitación.
- Hasta 2 rondas de ajustes. Todo lo que no esté acá se cotiza aparte.

## Primeros pasos (local)

```bash
npm install
cp .env.example .env.local      # completar con los valores reales (ver abajo)
npm run dev                     # sitio en http://localhost:3000, panel en /admin
```

1. Crear el proyecto en [sanity.io/manage](https://www.sanity.io/manage) (cuenta de Innovax) con dataset `production`.
2. Copiar el *Project ID* a `NEXT_PUBLIC_SANITY_PROJECT_ID` en `.env.local`.
3. En el proyecto de Sanity, agregar `http://localhost:3000` como origen CORS (con credenciales) para que el Studio embebido funcione.
4. Entrar a `/admin`, iniciar sesión y cargar la **Configuración general**.

Sin `NEXT_PUBLIC_SANITY_PROJECT_ID` el sitio igual compila y muestra textos por defecto.

## Stack

| Pieza | Tecnología | Por qué |
|---|---|---|
| Front + backend mínimo | Next.js 16 (App Router, Cache Components) + TypeScript | Un solo proyecto para páginas y endpoints de pagos |
| Estilos | Tailwind CSS | Colores de la fundación como variables |
| CMS | Sanity (Studio embebido con `next-sanity`) | Plan gratis, panel simple, imágenes optimizadas |
| Pagos | SDK `mercadopago` | Checkout Pro (única) y Suscripciones (mensual) |
| Hosting | Netlify (plan gratis) | Vercel Hobby no permite uso comercial |
| Mails (opcional) | Resend | Agradecimiento al donante |

## Decisiones importantes

1. **Hosting en Netlify, no en Vercel.** El plan Hobby de Vercel es solo para uso personal/no comercial y este proyecto nos lo pagan.
2. **Netlify funciona con créditos** (300 por mes en el plan gratis, con límite duro). Cada deploy a producción consume créditos, así que los cambios de contenido **no deben disparar un deploy**: el webhook de Sanity llama a `/api/revalidate` y se regenera solo la página afectada (revalidación on-demand).
3. **La tarjeta nunca pasa por nuestro servidor.** La carga y la guarda Mercado Pago.
4. **No cobramos "hosting" como ítem.** Cobramos desarrollo y mantenimiento. El plan gratis no se revende.
5. **Netlify y Sanity van a nombre de Innovax. Mercado Pago y el dominio, a nombre de la fundación.** La plata de las donaciones tiene que ir directo a la cuenta de la fundación, nunca pasar por una cuenta nuestra. Los créditos de Netlify son por cuenta y se comparten entre todos los sitios de ese equipo, así que hay que vigilarlos si se suman más clientes (o crear un equipo de Netlify aparte para Conydes).
6. **Imágenes:** salen del CDN de Sanity, no de Netlify, para no gastar ancho de banda.

## Cómo se cachea y se actualiza el contenido

- El proyecto usa **Cache Components** de Next 16 (`cacheComponents: true` en `next.config.ts`).
- Todas las consultas a Sanity pasan por `sanityFetch()` (`sanity/lib/client.ts`), que usa `'use cache'`, se etiqueta con un tag (normalmente el `_type` del documento) y dura hasta que alguien la invalide.
- Cuando la fundación publica algo, Sanity llama al webhook `/api/revalidate`, que ejecuta `revalidateTag(<_type>, "max")`. La página se regenera con el contenido nuevo **sin hacer un deploy**.
- Configuración del webhook en Sanity (sanity.io/manage → API → Webhooks): URL `https://<dominio>/api/revalidate`, método POST, proyección `{_type}`, secreto igual a `SANITY_REVALIDATE_SECRET`.
- Al consultar contenido nuevo, usar el mismo tag que el `_type` (por ejemplo `sanityFetch(query, ["actividad"])`), así la revalidación lo alcanza.
- Si Sanity no responde durante un build, el build falla a propósito, para no cachear una página vacía.
- **En desarrollo** (`npm run dev`) no hay webhook, así que el contenido se revalida a los pocos segundos: después de publicar en `/admin`, esperá un par de segundos y recargá una o dos veces. No hace falta reiniciar el servidor.
- Las consultas viven en `lib/queries.ts` y los tipos en `lib/types.ts`. Para sumar una consulta nueva, usar `sanityFetch(query, ["<_type>"])`.

> Las versiones instaladas son nuevas (Next 16, Sanity 6, next-sanity 13, mercadopago 3). Ante dudas de API, leer `node_modules/next/dist/docs/` y `AGENTS.md` antes de asumir.

## Estructura de carpetas

```
app/
  (site)/              páginas públicas
  admin/[[...tool]]/   Sanity Studio
  api/
    donar/             crea el pago o la suscripción en Mercado Pago
      suscripcion/     estado de una suscripción (para /gracias)
    webhooks/mp/       recibe confirmaciones de Mercado Pago
    revalidate/        recibe el webhook de Sanity
sanity.config.ts       configuración del Studio (basePath /admin)
sanity/
  env.ts               variables de entorno de Sanity
  lib/                 cliente (sanityFetch) y helper de imágenes
  schemas/             configuracion, actividad, aliado, integrante, donacion, suscripcion
components/
lib/                   clientes de Sanity y Mercado Pago
```

## Modelo de contenido (Sanity)

- **Actividad:** título, fecha, fotos, descripción, eje al que pertenece. Cada una tiene su página en `/actividades/<slug>`.
- **Aliado:** nombre, logo, descripción, link.
- **Integrante del equipo:** nombre, rol, foto.
- **Configuración general:** monto mínimo de donación, textos de Inicio y La Fundación, descripción de cada eje de trabajo, contacto (mail, WhatsApp, Instagram, ubicación), texto y formulario de voluntariado, montos sugeridos de donación.
- **Ejes de trabajo:** son fijos y viven en `lib/ejes.ts` (Investigación, Educación ambiental, Acción territorial). Desde el panel solo se edita su descripción. Cada eje tiene su página en `/ejes/<eje>` con sus actividades.
- **Contacto:** no hay formulario propio (necesitaría un servicio de mails). La página `/contacto` muestra los canales cargados en el panel y, para voluntariado, abre el formulario externo cargado (por ejemplo, Google Forms) o un mail con el asunto ya escrito.
- **Donación** (solo lectura): registro de cada pago recibido por webhook (donaciones únicas y cada cobro mensual).
- **Donación mensual (suscripción)** (solo lectura): una por suscripción, con su estado (activa, pausada, cancelada), monto por mes y próximo cobro.

## Flujo de donaciones

**Única:** el donante elige un monto sugerido (cargado en el panel) u otro monto, `POST /api/donar` crea una preferencia de Checkout Pro y lo redirige a Mercado Pago. Al terminar vuelve a `/gracias`, que muestra un mensaje según el resultado (aprobado, pendiente, rechazado o sin completar). Ese mensaje es solo informativo: la donación se registra con el webhook, no con los parámetros de la URL.

- Límites: el **monto mínimo** y los **montos sugeridos** los define la fundación en `/admin` → Configuración general → Donaciones (si el mínimo queda vacío se usa $1.000; no puede ser menor a $100). El máximo es fijo, $5.000.000. Sin centavos y en 1 pago (`lib/donaciones.ts`). El servidor valida todo de nuevo con el mínimo del panel.
- Sin `MP_ACCESS_TOKEN`, `/donar` muestra "muy pronto" y el mail de contacto en lugar del formulario. Como `/donar` es estática, después de cargar el token hay que hacer un build/deploy nuevo.
- La preferencia no lleva `notification_url`: los avisos llegan al webhook configurado en el panel de Mercado Pago, que es el que firma con `MP_WEBHOOK_SECRET`.

**Probar la donación única en sandbox:**

1. En [Tus integraciones](https://www.mercadopago.com.ar/developers/panel/app) crear una aplicación (Checkout Pro) y, en *Cuentas de prueba*, un usuario **vendedor** y uno **comprador**.
2. Con el vendedor de prueba, copiar sus credenciales de producción (`APP_USR-...`) a `MP_ACCESS_TOKEN` en `.env.local`. Al ser de un usuario de prueba, no mueven plata real.
3. `npm run build && npm start` (o `npm run dev`), entrar a `/donar`, elegir un monto y pagar **en una ventana de incógnito** iniciando sesión con el comprador de prueba y una [tarjeta de prueba](https://www.mercadopago.com.ar/developers/es/docs/checkout-pro/additional-content/your-integrations/test/cards). El nombre del titular decide el resultado: `APRO` aprobado, `OTHE` rechazado, `CONT` pendiente.
4. En local (`http://`) Mercado Pago no vuelve solo al sitio: usar el botón "Volver al sitio". Con una URL `https` (túnel o deploy preview, cargada en `NEXT_PUBLIC_SITE_URL`) vuelve solo cuando el pago se aprueba.
5. Antes de lanzar: cargar las credenciales de la cuenta de la fundación en Netlify y hacer un pago real chico.

**Mensual:** en `/donar` el donante elige "Todos los meses", un monto (sugeridos de la donación mensual del panel, u otro) y su mail de Mercado Pago. `POST /api/donar` crea una suscripción (preapproval sin plan, en estado `pending`) y lo redirige a Mercado Pago para cargar la tarjeta y autorizarla. El primer cobro se hace al autorizar y después uno por mes, por el mismo monto. Al terminar vuelve a `/gracias?tipo=mensual&preapproval_id=...`, que consulta el estado en `GET /api/donar/suscripcion` y muestra el mensaje (de nuevo, solo informativo).

- **Mail obligatorio:** Mercado Pago exige `payer_email`, y el donante tiene que entrar a Mercado Pago con la cuenta de ese mail.
- **Estados** (`lib/mercadopago.ts`): `authorized` → activa, `pending` → pendiente (todavía no autorizó), `paused` → pausada, `cancelled` → cancelada. "Pago rechazado" es un estado de cada cobro mensual, no de la suscripción: Mercado Pago reintenta el cobro solo y, si sigue fallando, cancela la suscripción. Los cambios de estado y cada cobro (aprobado o rechazado) los registra el webhook (ver más abajo).
- **Cancelar:** el donante la pausa o cancela desde su cuenta de Mercado Pago (Perfil → Suscripciones). El sitio no necesita pantalla propia (habría que identificar al donante).
- **`back_url` con https:** a diferencia de Checkout Pro, Mercado Pago no acepta direcciones de localhost para la suscripción. Para probar hace falta una URL `https` pública en `NEXT_PUBLIC_SITE_URL` (un túnel o un deploy preview).

**Probar la donación mensual en sandbox:**

1. Mismas credenciales del vendedor de prueba en `MP_ACCESS_TOKEN`. Comprador y vendedor tienen que ser los dos usuarios de prueba.
2. Levantar el sitio con una URL `https` y cargarla en `NEXT_PUBLIC_SITE_URL`.
3. En `/donar` elegir "Todos los meses", un monto y, como mail, **el del comprador de prueba** (está en *Cuentas de prueba*).
4. En una ventana de incógnito, entrar a Mercado Pago con el comprador de prueba y autorizar con una tarjeta de prueba (titular `APRO`). Al volver, `/gracias` tiene que decir que la suscripción quedó activa.
5. Volver sin terminar (o cerrar Mercado Pago y abrir `/gracias?tipo=mensual&preapproval_id=<id>`) muestra "todavía no está confirmada". Pausar o cancelar la suscripción desde la cuenta del comprador y recargar `/gracias` muestra "no está activa".
6. Ver la suscripción y sus cobros en el panel del vendedor de prueba (Suscripciones).
7. Con el webhook configurado (eventos **Pagos** y **Planes y suscripciones**, apuntando a la URL `https`), en `/admin` → Donaciones mensuales tiene que aparecer la suscripción activa (y después pausada o cancelada), y en Donaciones (registro) el primer cobro como donación mensual.

**Webhook de Mercado Pago (registro de donaciones):** `/api/webhooks/mp` recibe los avisos de pagos y guarda cada donación en Sanity (`/admin` → Donación (registro)).

- Valida la firma (`x-signature`, HMAC-SHA256 con `MP_WEBHOOK_SECRET`); si no es válida responde 401.
- No confía en el contenido del aviso: con el id consulta el pago a la API de Mercado Pago y guarda lo que responde (monto, estado, mail del donante, fecha, referencia).
- El documento se llama `donacion-mp-<id del pago>`: si Mercado Pago avisa varias veces por el mismo pago (creado, aprobado, devuelto), se actualiza el mismo registro en vez de duplicarlo.
- Solo registra pagos creados desde el sitio (`metadata.tipo` / `external_reference` `unica-…` o `mensual-…`). Otros cobros de la cuenta se ignoran con 200.
- Si falla Mercado Pago o Sanity responde 500, y Mercado Pago reintenta solo.
- Necesita `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`, `NEXT_PUBLIC_SANITY_PROJECT_ID` y `SANITY_API_WRITE_TOKEN` (token de Sanity con permiso *Editor*, sanity.io/manage → API → Tokens).
- Mail de agradecimiento: todavía no (Mercado Pago ya le manda el comprobante al donante). Se puede sumar con Resend cuando haya dominio propio verificado.

Configurarlo: en [Tus integraciones](https://www.mercadopago.com.ar/developers/panel/app) → la aplicación → *Webhooks* → URL `https://<dominio>/api/webhooks/mp` (para producción y para pruebas), eventos **Pagos** y **Planes y suscripciones**. Copiar la *clave secreta* que muestra ese panel a `MP_WEBHOOK_SECRET`. El botón *Simular* del panel sirve para probar la firma: como manda un id de pago inventado, el webhook responde 200 "Ignorado: el pago no existe". Para probar de punta a punta en local hace falta un túnel https (por ejemplo, `cloudflared` o `ngrok`) apuntando a `localhost:3000`.

**Avisos de la donación mensual** (evento *Planes y suscripciones*):

- `subscription_preapproval`: la suscripción se activó, se pausó o se canceló. Se consulta la suscripción y se guarda en `/admin` → Donaciones mensuales (documento `suscripcion-mp-<id>`, uno por suscripción, se actualiza con cada aviso). Las que siguen pendientes (el donante no terminó de autorizar) no se registran.
- `subscription_authorized_payment`: un cobro mensual. Se consulta el cobro (`/authorized_payments/<id>`, el SDK no lo trae) y su suscripción, y se guarda como Donación (registro) de tipo mensual con el estado del pago (`approved`, `rejected`...). Usa el mismo `_id` que los pagos (`donacion-mp-<id del pago>`), así que si el cobro también llega como aviso de pago no se duplica. Si un cobro se rechaza y Mercado Pago lo reintenta, el reintento es otro pago y queda como otra donación.
- La suscripción y sus cobros comparten la *referencia externa* (`mensual-<uuid>`).
- Solo se registran las suscripciones creadas desde el sitio (`external_reference` `mensual-…`).

## Variables de entorno

```
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SANITY_PROJECT_ID=
NEXT_PUBLIC_SANITY_DATASET=
SANITY_API_READ_TOKEN=
SANITY_API_WRITE_TOKEN=
SANITY_REVALIDATE_SECRET=
MP_ACCESS_TOKEN=
MP_WEBHOOK_SECRET=
RESEND_API_KEY=        # opcional
```

Nunca se suben al repo. Se cargan en Netlify y en un `.env.local` propio de cada uno.

## Identidad visual

- Verde hoja y naranja/durazno (del logo), fondos blancos o crema, azul oscuro como acento en botones y títulos.
- Fotos reales de naturaleza de la zona (río, monte), mucho aire, nada recargado.
- Falta pedir el logo original (SVG o PNG transparente).

## Orden de trabajo sugerido

1. ✅ Base del proyecto: Next + Tailwind + Sanity Studio, esquemas y webhook de revalidación (`/api/donar` y `/api/webhooks/mp` son stubs).
2. Esquemas de Sanity y carga de contenido de prueba.
3. Páginas públicas conectadas al CMS.
4. Donación única (sandbox de Mercado Pago, después prueba con un pago real chico).
5. Donación mensual y webhooks.
6. Revalidación on-demand, dominio, deploy en Netlify y alertas de uso de créditos.
7. Capacitación y entrega.

## Pendientes con la fundación

- [ ] Textos, fotos y logo en buena calidad
- [ ] Cuenta de Mercado Pago de la fundación y credenciales
- [ ] Dominio elegido (por ejemplo, conydes.org.ar), registrado a nombre de la fundación
- [ ] Seña del 50%

## Acuerdos del equipo

- Una rama por tarea, pull request antes de mergear a `main`.
- `main` es lo que está en producción: no se pushea directo.
- Antes de agregar una dependencia o un servicio nuevo, se avisa, para no romper el costo cero de la fundación.
