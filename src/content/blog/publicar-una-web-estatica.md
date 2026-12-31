---
title: "Cómo publicar una web moderna sin pagar alojamiento"
description: "Integración de GitHub, Astro y DigitalOcean."
published: 2026-12-30
category: Infraestructura
tags: [DevOps, DigitalOcean, Astro]
cover: hosting
order: 4
---

Cuando hablamos de publicar una página web, normalmente pensamos en contratar un servidor, configurar un dominio, instalar un servidor web y realizar una serie de configuraciones.

Pero no todos los proyectos necesitan esa infraestructura.

Umasapa es un proyecto donde queremos compartir tecnología y conocimientos. No buscamos generar ingresos con nuestra página, así que tampoco tiene mucho sentido incrementar nuestros gastos de infraestructura.

Si podemos resolverlo utilizando servicios gratuitos, mucho mejor.

## Nuestra arquitectura

En Umasapa utilizamos GitHub como repositorio de código y DigitalOcean App Platform como plataforma de alojamiento.

Para la nueva versión incorporamos Astro, que nos permite generar los archivos estáticos necesarios para publicar nuestra web.

El flujo con el despliegue automático habilitado es bastante sencillo:

1. Modificamos el código desde nuestra computadora.
2. Enviamos los cambios a GitHub.
3. DigitalOcean detecta una actualización en el repositorio.
4. Compila el proyecto.
5. Publica los archivos generados.

Con el despliegue automático habilitado, no tenemos que conectarnos manualmente a un servidor cada vez que queremos realizar una actualización.

## Preparando la aplicación

Cuando terminamos de desarrollar nuestros cambios, podemos ejecutar:

```bash
npm run build
```

Astro genera los archivos de producción dentro del directorio `dist`.

Ese directorio contiene el HTML, CSS, JavaScript y los demás recursos necesarios para mostrar nuestra página.

No tenemos que mantener Node.js ejecutándose permanentemente.

## Configurando DigitalOcean

La configuración prevista para nuestro proyecto es:

- Tipo de recurso: Static Site.
- Repositorio: GitHub.
- Comando de compilación: `npm run build`.
- Directorio de salida: `dist`.
- Despliegue automático: conservar la configuración actual.

Es importante seleccionar correctamente el tipo de recurso. Si configuramos la aplicación como un servicio web con ejecución permanente, podemos generar gastos que no necesitamos.

## ¿Realmente es gratis?

DigitalOcean dispone de un plan gratuito para aplicaciones estáticas, aunque existen límites en la cantidad de aplicaciones y en la transferencia de datos.

Por eso debemos revisar las condiciones vigentes y optimizar nuestros recursos. Gratuito no significa ilimitado. [Consultar los planes de App Platform](https://docs.digitalocean.com/products/app-platform/details/pricing/).

## Nuestra conclusión

En otros proyectos necesitamos balanceadores de carga, bases de datos, Redis, workers y servidores dedicados.

Pero Umasapa tiene necesidades completamente diferentes.

Parte de desarrollar software también consiste en reconocer cuándo no necesitamos toda esa infraestructura.

Mientras podamos mantener nuestra página dentro de los límites gratuitos, seguiremos utilizando esta arquitectura.

[Documentación oficial de DigitalOcean App Platform](https://docs.digitalocean.com/products/app-platform/)
