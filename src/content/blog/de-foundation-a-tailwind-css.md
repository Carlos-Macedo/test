---
title: "De Foundation a Tailwind CSS: modernizando nuestra web"
description: "Una nueva forma de construir nuestra identidad visual."
published: 2026-12-30
category: Frontend
tags: [Tailwind CSS]
cover: tailwind
order: 2
---

Hace varios años utilizábamos Foundation para desarrollar nuestra página. En su momento nos parecía una muy buena alternativa para construir interfaces responsivas sin tener que escribir todos los estilos desde cero.

Sin embargo, la tecnología sigue avanzando y nosotros tampoco podemos quedarnos utilizando siempre las mismas herramientas.

Para esta nueva versión de Umasapa hemos decidido trabajar con Tailwind CSS.

## ¿Qué cambia realmente?

Foundation nos proporcionaba componentes y estructuras que podíamos utilizar directamente.

Tailwind CSS tiene un enfoque diferente. En lugar de entregarnos una interfaz con una apariencia determinada, nos proporciona pequeñas clases de utilidad que podemos combinar para construir nuestro propio diseño.

Al principio puede parecer un poco extraño encontrar tantas clases dentro de una etiqueta HTML, especialmente si estamos acostumbrados a mantener nuestros estilos en archivos separados.

Pero cuando entendemos cómo funciona, encontramos bastante sentido en esta forma de trabajar.

## Un ejemplo sencillo

Supongamos que queremos construir un botón con fondo azul, texto blanco, bordes redondeados y una reacción al pasar el cursor.

```html
<button class="rounded-lg bg-blue-500 px-6 py-3
               font-medium text-white
               transition-colors hover:bg-blue-600">
  Conoce nuestra tecnología
</button>
```

Cada clase tiene una responsabilidad específica.

No tenemos que crear una nueva clase CSS para cada botón que aparezca en nuestra página.

Por supuesto, eso tampoco significa que debamos repetir las mismas combinaciones por todo el proyecto. Podemos reutilizarlas mediante componentes.

## Construyendo nuestra propia identidad

Una de las cosas que queremos evitar es que Umasapa parezca una plantilla descargada de Internet.

Queremos conservar nuestro azul característico, incorporar fondos oscuros, utilizar espacios amplios y trabajar con una tipografía limpia.

Tailwind nos permite definir nuestros propios colores, tamaños y reglas visuales para mantener consistencia entre las diferentes páginas.

## ¿Foundation era malo?

Para nada. Foundation cumplía con nuestras necesidades en aquel momento.

No se trata de cambiar de tecnología simplemente porque apareció algo nuevo. Se trata de evaluar qué herramienta se adapta mejor a lo que queremos construir ahora.

En nuestro caso, Tailwind CSS nos ofrece una buena combinación de flexibilidad, personalización y simplicidad.

[Documentación oficial de Tailwind CSS](https://tailwindcss.com/)
