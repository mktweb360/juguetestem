# CLAUDE.md — juguetestem.es

Blog de afiliación de Amazon Associates de Mkt Web 360 (uno de los 5 blogs de monetización). Next.js (App Router, SSG) desplegado en Vercel desde la rama `main` de GitHub (mktweb360/juguetestem).

Antes de tocar nada, lee el HISTORIAL vigente del proyecto, que es la fuente de verdad del estado. Está en OneDrive › Mkt Web 360 › 1-Agencia › Blogs monetización y tiene copia en la carpeta Monetización de Google Drive.

## Flujo obligatorio de cambios

1. `git pull`. José trabaja en dos equipos.
2. Crea una rama (`fix/...`, `contenido/...`). Nada se commitea directamente en `main`.
3. `pnpm build`, que ejecuta `next build && node scripts/verify-build.mjs`. Tiene que terminar en ✔. En GitHub Actions lo ejecuta además el job `build` en cada PR.
4. `git push -u origin <rama>`. Vercel genera una vista previa: revísala (HTML servido, title, canonical, enlaces a Amazon con el tag).
5. Fusiona en `main` solo con la vista previa verificada y con el OK de José, por PR o por `git merge --ff-only`.
6. Tras el deploy, verifica en vivo, en modo lectura:
   - el job `en-vivo` de GitHub Actions (`.github/workflows/verificar.yml`) se ejecuta solo tras cada fusión en `main`: espera al despliegue de Vercel y comprueba todo el sitemap (HTTP 200, canonical, GA4, sin precio en €, tag en enlaces de producto de Amazon). Se lee en la pestaña Checks del commit o con `gh api repos/mktweb360/<repo>/commits/<sha>/check-runs`. El `curl` manual queda para una URL concreta o si el job falla;
   - si se tocó el layout, el consentimiento o los scripts, un hit en GA4 Tiempo real;
   - rastreo con `C:Usersadmon
eposscanseo-tecnico.mjs juguetestem.es`, `imagenes.mjs` y `enlaces-externos.mjs`.
7. Registra lo hecho en el HISTORIAL (fecha, commits y verificación). Una tarea puntual se cierra con su guarda automática (principio 28 del CORE); una recurrente se convierte en skill o en tarea programada.

Los commits se firman con la identidad del repo (José Marcos), sin líneas de coautoría de herramientas de IA.

## scripts/verify-build.mjs — no quitarlo del build

Hace fallar la build, y por tanto el deploy, si:
- falta GA4 (G-RMX1Q4HX32) o el canonical absoluto en alguna página;
- hay títulos duplicados o imágenes locales que no existen en `public/`;
- el sitemap o robots.txt no están bien;
- se incumple Amazon Associates:
  - un precio en €;
  - «mejor precio», «comparativa de precios», «más vendido» o «chollo»;
  - valoraciones (★, «x de 5», «opiniones verificadas»);
  - un número de reseñas;
  - JSON-LD de Product, offers o aggregateRating;
  - un € en `public/llms.txt`.

Las excepciones justificadas van en `scripts/compliance-allow.json`, con el motivo. Nunca se desactiva una regla para que pase la build.

## Reglas de contenido y catálogo

- **Amazon Associates:**
  - Sin precios, valoraciones ni número de reseñas escritos a mano.
  - Los enlaces siempre con `amazonLink(ASIN)`, que lleva el tag `cclaserdepi01-21`.
  - En redes, nunca un enlace de afiliado directo: siempre la URL de la guía con UTM.
- **Productos nuevos:**
  - Solo con botón de compra en Amazon.es el día del alta.
  - Datos solo de la ficha de Amazon o del fabricante.
  - «Vendido por un tercero» en contras cuando corresponda.
  - Si el ASIN deja de venderse, se marca `unavailable: "AAAA-MM-DD"` y se añade un 301 a una URL permanente temáticamente cercana (otra ficha viva del mismo tipo o, si no la hay, la categoría de la tienda) en next.config.ts o data/redirects.ts; verify-build falla si falta o si el destino no existe o está retirado. El slug no se borra de data/products.ts.
  - Desde Node, Amazon devuelve captcha. Para verificar usa `fetch` + `DOMParser` en una pestaña de amazon.es.
- **Title:**
  - El `<title>` final, con la marca, mide 70 caracteres o menos y no puede ser igual al H1. En artículos se usa `seoTitle`.
  - Las fichas de producto usan `productTitleUnique()` de `lib/seo.ts`.
- **Textos:**
  - Sin datos inventados. Cada cifra, con fuente oficial enlazada y fecha.
  - Antes de publicar, revisión de huellas de IA (E1 §8.9: paralelismos vacíos, adverbios redundantes, conclusiones obvias, listas que deberían ser prosa, transiciones de manual, frases de impacto genérico).
- **Dónde va cada cosa:** artículos en data/posts.ts (seoTitle) + app/blog/[slug]/page.tsx (cuerpo).
- Fichas no disponibles: 301 a ficha viva cercana o a la categoría (la guarda de verify-build lo exige). Fichas sin imagen propia usan CATEGORY_IMAGE en app/tienda/[categoria]/[producto]/page.tsx.

## Medición

GA4 G-RMX1Q4HX32 (cuenta mktweb360@gmail.com) en `components/Analytics.tsx`:
- Consent Mode v2 con todo denegado por defecto y `gtag_enable_tcf_support`.
- La analítica se concede leyendo el TCF (propósito 1 + 8 o 9).
- Evento `clic_amazon` en cada clic a Amazon.
- Las cookies `_ga` figuran en la política de cookies y el tratamiento, en la de privacidad.

Search Console: propiedad https://www.juguetestem.es/ en la cuenta `/u/0/` (mktweb360@gmail.com; `/u/1/` es galindosjm@gmail.com y no tiene acceso a la propiedad).
