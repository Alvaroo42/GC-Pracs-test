# GC prácticas · Practica el test

Web de práctica tipo test para el examen de **prácticas de Gráficos por Computador** (Universidad de Alicante, 3.º de Ingeniería Multimedia).

- 374 preguntas en 13 bloques: OpenGL, GLSL, shaders, modelos 3DS, transformaciones, cámaras, proyecciones, estado (z-buffer, culling, modos, blending), stencil y selección, iluminación, texturas, GLUT/GLUI y la teoría que aparece en el Daypo.
- Fuentes: examen de prácticas de enero de 2019, las «posibles preguntas» de Wuolah (gratuito y premium), el Daypo de prácticas y preguntas nuevas a partir de los PDF de OpenGL, las seis guías, la presentación y el enunciado de la Práctica 2 (curso 2026-27).
- Cuando los apuntes de Wuolah se equivocan (attributes en vez de uniform, `gl_FragColor`, `a = b.wzyx`…), la explicación lo dice. La chuleta tiene un apartado «Trampas» con todos los casos.
- Las preguntas de teoría del Daypo se han comprobado con las diapositivas de 2026. Se han dejado fuera las que no se pueden confirmar con el material.
- Las opciones se barajan en cada intento (salvo las que dicen «Todas / Ninguna…») y los distractores están equilibrados: la opción más larga es la correcta solo en un 20 % de las preguntas.

## Modos

- **Simulacro**: 20, 30, 40 o 60 preguntas repartidas por bloque, con tiempo, penalización opcional y hoja de respuestas. La nota se ve al entregar.
- **Práctica**: corrección y explicación tras cada respuesta, con filtro por bloque, fuente y dificultad.
- **Todas las preguntas**: el banco entero barajado, con la posición guardada para seguir otro día.
- **Por bloques**: todas las preguntas de un bloque, en práctica o en examen.
- **Repaso de falladas**: cada fallo vuelve hasta acertarlo dos veces seguidas.
- **Chuleta**: resumen de cada bloque con buscador.
- **Modo trampa**: solo las difíciles.

El examen es el 12 de enero de 2027 (la cuenta atrás de la portada se puede cambiar). El progreso y la fecha se guardan en el `localStorage` del navegador y se pueden exportar e importar desde «Progreso».

## Estructura

```
index.html
css/app.css
js/banco-core.js      núcleo del banco
js/data/*.js          preguntas por bloque: [fuente, enunciado, opciones, correcta, explicación, dificultad]
js/data/chuleta.js    resumen por bloque
js/app.js             lógica de la web
```

Sitio estático: se publica con GitHub Pages desde la rama `main`.
