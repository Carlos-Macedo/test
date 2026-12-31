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

## DigitalOcean App Platform

Sube `umasapa-2.0` para revisión y abre una pull request hacia la rama conectada a producción. Antes de fusionar, verifica que el componente existente sea un **Static Site**, que App Platform apunte al repositorio y la rama correctos y que use los ajustes de la tabla. Confirma en la consulta oficial de SUNAT la denominación del RUC 20607171743. Las fichas públicas consultadas coinciden en **UMASAPA S.A.C.S**.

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
