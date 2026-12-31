---
title: "Implementando modo oscuro con Tailwind CSS y TypeScript"
description: "Temas personalizados con Tailwind CSS y TypeScript."
published: 2026-12-30
category: Diseño
tags: [TypeScript, Tailwind CSS]
cover: theme
order: 5
---

Si algo tenemos claro al momento de diseñar Umasapa 2.0 es que nos gustan las interfaces oscuras.

Los fondos oscuros combinan bastante bien con nuestro azul característico y con la ilustración de la portada. Sin embargo, tampoco podemos asumir que todos nuestros visitantes tienen las mismas preferencias.

Por eso decidimos implementar ambos temas.

## No se trata simplemente de cambiar el fondo

Implementar correctamente un modo oscuro implica mucho más que cambiar un fondo blanco por uno negro.

Tenemos que considerar los colores del texto, los bordes, los botones, las tarjetas, los estados interactivos y la legibilidad del contenido.

Incluso una animación que se ve bien sobre un fondo oscuro puede necesitar ajustes para funcionar correctamente sobre un fondo claro.

## Trabajando con Tailwind CSS

Tailwind dispone de una variante llamada `dark` que nos permite aplicar estilos específicos cuando está activo el tema oscuro.

Por ejemplo:

```html
<div class="bg-white text-slate-900
            dark:bg-slate-950 dark:text-white">
  Bienvenidos a Umasapa.
</div>
```

Podemos controlar esta variante utilizando un atributo en el documento HTML.

En Tailwind CSS 4 podemos definirlo de la siguiente manera:

```css
@import "tailwindcss";

@custom-variant dark (
  &:where([data-theme="dark"], [data-theme="dark"] *)
);
```

De esta forma podemos administrar ambos temas sin necesidad de crear dos páginas diferentes.

## Guardando la preferencia del usuario

No tendría mucho sentido permitir que alguien seleccione el modo oscuro si cada vez que vuelve a nuestra página tiene que activarlo nuevamente.

Podemos guardar su elección utilizando `localStorage`, una herramienta del navegador que nos permite conservar pequeñas cantidades de información localmente.

```typescript
type Theme = "light" | "dark";

function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("theme", theme);
}
```

Este ejemplo muestra la lógica básica. En una implementación completa también debemos recuperar el tema antes de mostrar la página, manejar posibles restricciones de almacenamiento y actualizar el estado accesible del botón.

## ¿Cuál será nuestro tema predeterminado?

Para Umasapa hemos elegido el modo oscuro como parte de nuestra identidad visual.

Pero queremos ofrecer la posibilidad de cambiar al modo claro desde cualquier sección de la página.

## Pequeños detalles que hacen la diferencia

Muchas veces nos concentramos tanto en la funcionalidad de una aplicación que dejamos de lado detalles que pueden mejorar considerablemente la experiencia del usuario.

Un cambio de tema, una transición suave o una buena combinación de colores pueden hacer que una página se sienta mucho más agradable.

No siempre necesitamos desarrollar grandes funcionalidades para mejorar nuestro software.

A veces, las pequeñas cosas también importan.

[Documentación oficial sobre modo oscuro en Tailwind CSS](https://tailwindcss.com/docs/dark-mode)
