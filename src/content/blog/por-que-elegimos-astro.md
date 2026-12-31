---
title: "¿Por qué elegimos Astro para Umasapa 2.0?"
description: "Una arquitectura moderna sin necesidad de un servidor permanente."
published: 2026-12-30
category: Arquitectura
tags: [Astro]
cover: astro
order: 1
---

Durante mucho tiempo nuestra página estuvo prácticamente abandonada. Teníamos nuestro logotipo, un mensaje de bienvenida y la famosa frase «Página en construcción». Creo que ya era momento de hacer algo al respecto.

Cuando empezamos a plantear la nueva versión de Umasapa, nos hicimos una pregunta: ¿realmente necesitamos un backend para una página que solo busca compartir información y experiencias sobre tecnología?

La respuesta fue bastante sencilla: no.

## ¿Qué es Astro?

Astro es un framework de desarrollo web que nos permite construir páginas modernas, rápidas y, principalmente, orientadas al contenido.

Una de las cosas que más nos llamó la atención es su capacidad de generar páginas estáticas durante la compilación. Esto significa que podemos tener una web completa sin necesidad de mantener un servidor ejecutando nuestra aplicación permanentemente.

## ¿Por qué no utilizar Ruby on Rails?

Quienes trabajamos con Ruby on Rails sabemos lo cómodo que resulta desarrollar aplicaciones con este framework. Tenemos prácticamente todo lo necesario para construir sistemas complejos.

Pero tampoco significa que tengamos que utilizar Rails para absolutamente todo.

Nuestra página tendrá tres secciones: Inicio, Tecnología y Blog. No necesitamos usuarios, sesiones, una base de datos ni procesos en segundo plano.

Entonces, ¿para qué complicarnos?

Astro encaja bastante bien con lo que queremos construir.

## Menos JavaScript, pero sin renunciar a la interactividad

Astro puede generar componentes HTML sin enviar innecesariamente todo su código JavaScript al navegador.

Cuando necesitamos interactividad, podemos incorporarla de manera específica. Este concepto está relacionado con su arquitectura de islas.

Por ejemplo, nuestra cabecera, nuestros artículos y el pie de página pueden ser completamente estáticos, mientras que la ilustración interactiva de la portada y el selector de tema ejecutan JavaScript.

## Un blog sin base de datos

Otra característica que nos parece interesante es el soporte para Markdown.

Podemos escribir un artículo, guardarlo en nuestro repositorio de GitHub y generar nuevamente la página.

Sin paneles administrativos, sin gestionar usuarios y sin mantener una base de datos únicamente para guardar publicaciones.

## Nuestra conclusión

No siempre necesitamos utilizar la tecnología más compleja para resolver un problema sencillo.

En Umasapa queremos construir una página que sea agradable de visitar, fácil de mantener y que nos permita compartir lo que aprendemos.

Astro será nuestra base para conseguirlo.

[Documentación oficial de Astro](https://docs.astro.build/)
