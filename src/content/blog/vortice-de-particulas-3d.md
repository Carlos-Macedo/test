---
title: "Creando un vórtice de partículas 3D con Three.js"
description: "Gráficos tridimensionales generados en tiempo real."
published: 2026-12-30
category: WebGL
tags: [Three.js]
cover: vortex
order: 3
---

Cuando empezamos a diseñar Umasapa 2.0, queríamos incorporar algún elemento que hiciera diferente nuestra página principal.

Podíamos colocar una imagen, una fotografía o incluso un video. Pero se nos ocurrió algo un poco más interesante: crear nuestra propia animación mediante código.

Al final, somos desarrolladores. Algún gusto nos tenemos que dar.

El vórtice fue un prototipo de la portada. Después volvimos a la ilustración original de Umasapa y la animamos por partes. Acá queda lo que aprendimos probando la versión 3D.

## ¿Qué es Three.js?

Three.js es una biblioteca de JavaScript que facilita el desarrollo de gráficos tridimensionales en el navegador.

Nos permite trabajar con escenas, cámaras, geometrías, materiales y diferentes efectos visuales sin tener que implementar directamente toda la lógica de WebGL.

En nuestro caso la usamos para generar un vórtice compuesto por miles de partículas luminosas.

## ¿Cómo se construye una partícula?

En términos sencillos, una partícula es un punto ubicado en el espacio mediante tres coordenadas: X, Y y Z.

Si generamos miles de estos puntos utilizando funciones matemáticas, podemos formar diferentes estructuras.

Por ejemplo, podemos distribuirlos siguiendo un patrón circular:

```javascript
const angle = Math.random() * Math.PI * 2;
const radius = 2 + Math.random();

const x = Math.cos(angle) * radius;
const y = Math.sin(angle) * radius;
const z = Math.random() - 0.5;
```

Este pequeño ejemplo genera posiciones alrededor de un anillo. Todavía no es un vórtice completo, pero nos permite entender el principio.

Al modificar el radio, la profundidad y el ángulo de los puntos, podemos construir formas cada vez más interesantes.

## ¿Cómo conseguimos el movimiento?

La idea es actualizar la posición de las partículas o la rotación de la estructura a medida que transcurre el tiempo.

También podemos utilizar funciones como seno y coseno para crear movimientos más suaves, sin que la animación parezca mecánica.

Con shaders podemos controlar aspectos como el color, el tamaño y la luminosidad de las partículas.

## No todo es estética

Una animación puede verse espectacular en nuestra computadora, pero ocasionar problemas de rendimiento en un teléfono.

Por eso debemos considerar:

- La cantidad de partículas.
- La resolución de renderizado.
- El consumo de recursos de la GPU.
- Las preferencias de movimiento del usuario.
- La capacidad de los dispositivos móviles.

También queremos detener la animación cuando no se encuentre visible.

## ¿Por qué no utilizar un video?

Porque queremos que la animación forme parte de nuestra página y no sea solamente un archivo reproduciéndose en segundo plano.

Además, generar los gráficos mediante código nos permite reaccionar al movimiento del cursor y modificar el comportamiento de las partículas en tiempo real.

Es una buena oportunidad para aprender un poco más sobre matemáticas, gráficos tridimensionales y programación.

[Documentación oficial de Three.js](https://threejs.org/)
