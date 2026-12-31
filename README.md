# Umasapa 2.0

Sitio estático de Umasapa con Astro, Tailwind CSS 4, TypeScript y Lucide. Las fuentes se sirven con el sitio. La ilustración original de la portada se publica en WebP adaptable y se anima con CSS.

## Desarrollo local

Usa Node.js 24 LTS y npm 11. Con nvm, ejecuta `nvm use` desde la raíz.

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

La compilación genera `dist/` con HTML, CSS, JavaScript y recursos estáticos. `npm run preview` permite revisar esa salida en local.

## Publicar artículos

Crea un archivo Markdown en `src/content/blog/`. Usa un nombre único con minúsculas y guiones, que determina la URL. Incluye los campos siguientes al inicio del archivo y escribe el artículo debajo.

```yaml
---
title: "Título del artículo"
description: "Descripción breve para el listado y los buscadores."
published: 2026-12-30
category: "Desarrollo de software"
tags: ["Astro", "TypeScript"]
draft: true
---
```

Usa bloques de código con el lenguaje indicado para activar el resaltado. La compilación calcula el tiempo de lectura. Cambia `draft` a `false` cuando el artículo esté aprobado y publícalo mediante el flujo de commits de GitHub.

Los proyectos aprobados se agregan en `src/content/projects.ts` con título, descripción y URL opcional. La página Tecnología muestra el bloque cuando se agrega el primer proyecto. Las herramientas de la página se presentan como líneas de exploración.

## Umasapa Labs

El catálogo tipado vive en `src/labs/catalog.ts` y la configuración de formularios en `src/labs/forms.ts`. Cada procesador de `src/labs/tools/` corresponde a una ruta estática bajo `/tecnologia/labs/`. El navegador carga el módulo de cada herramienta cuando se usa. Los datos de entrada se procesan en memoria, con un límite general de 1 MiB por operación y límites específicos para operaciones costosas. El tema es la única preferencia guardada. Mi IP consulta el endpoint del mismo dominio `/cdn-cgi/trace` al pulsar el botón y usa únicamente el campo `ip`. En la vista previa Docker, Nginx reenvía esa consulta a Umasapa y devuelve la IP pública de salida del contenedor. La prueba automatizada usa una dirección de ejemplo.

Web Crypto calcula hashes, genera UUID y facilita la verificación de firmas. QRCode genera QR locales. YAML, Papa Parse, Marked y DOMPurify procesan formatos, cron-parser calcula ejecuciones, diff compara líneas, y Peculiar X.509 con ASN1.js inspeccionan material público. Los certificados de `tests/fixtures/` son ficticios y solo contienen material público. Highlight.js se carga al editar contenido con sintaxis compatible. Las entradas de más de 24 000 caracteres se editan como texto plano.

### Pruebas con Docker

```sh
npm ci
npm test
npm run check
npm run build
docker run --rm --name umasapa-labs-preview -p 127.0.0.1:4324:80 \
  -v "$PWD/dist:/usr/share/nginx/html:ro" \
  -v "$PWD/tests/nginx-preview.conf:/etc/nginx/conf.d/default.conf:ro" nginx:alpine
```

Con el contenedor en ejecución, abre `http://127.0.0.1:4324/tecnologia/labs/`. Desde otra terminal, ejecuta `CHROME_PATH="/ruta/al/ejecutable/de/Chrome" npm run test:browser`. Puedes indicar otro servidor local con `LABS_ORIGIN`.

## DigitalOcean App Platform

Sube `umasapa-labs` para revisión y abre una pull request hacia la rama conectada a producción. Antes de fusionar, verifica que el componente existente sea un **Static Site**, que App Platform apunte al repositorio y la rama correctos y que use los ajustes de la tabla. Confirma en la consulta oficial de SUNAT la denominación del RUC 20607171743. Las fichas públicas consultadas coinciden en **UMASAPA S.A.C.S**.

Con Autodeploy habilitado, la fusión en la rama conectada inicia la compilación y el despliegue. Si Autodeploy está deshabilitado, se requiere un despliegue manual o autorización para habilitarlo.

| Ajuste | Valor |
| --- | --- |
| Recurso | Static Site del plan gratuito |
| Repositorio y rama de producción | Los ya conectados |
| Directorio de origen | Raíz del repositorio |
| Comando de compilación | `npm run build` |
| Directorio de salida | `dist` |
| Autodeploy | Conservar el valor actual |

Node.js se usa durante la compilación. El alojamiento sirve el contenido de `dist/` directamente. Conserva el dominio y la configuración DNS existentes. La compresión y las cabeceras de caché se verifican por separado en la respuesta HTTP del alojamiento. App Platform documenta su propia política de caché para sitios estáticos.

- [Documentación del buildpack Node.js de DigitalOcean](https://docs.digitalocean.com/products/app-platform/reference/buildpacks/nodejs/)
- [Consulta oficial de RUC de SUNAT](https://e-consultaruc.sunat.gob.pe/cl-ti-itmrconsruc/jcrS00Alias)
- [Política de caché en App Platform](https://docs.digitalocean.com/products/app-platform/how-to/configure-edge-settings/#cache-control)
