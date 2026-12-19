// Chuleta de repaso por bloque. Formato: [concepto, explicación]. El texto entre `comillas invertidas` se muestra como código.
B.resumen("OGL", [
["OpenGL", "API estándar (especificación de Khronos) para comunicarse con la GPU. Funciona como una máquina de estados: lo que activas con `glEnable` vale hasta que lo cambias."],
["Versiones", "1992 · 2.0 introduce GLSL · 3.1 quita casi todo el pipeline fijo del perfil core · 4.6 es la última. OpenGL ES = móviles y consolas. El sucesor de bajo nivel es Vulkan."],
["Librerías", "`gl` básica · `glu` utilidades · `glew` carga funciones y extensiones (sin ella no hay shaders: «para gestionar los shaders») · `glm` matemáticas · `glut` ventana, eventos y menús · `glui` interfaz. En Code::Blocks, el orden del linker importa."],
["Prefijos y sufijos", "Funciones `gl…`, constantes `GL_…`. Sufijo = número + tipo (+ v si va por puntero): `glUniform4fv` = 4 floats por array. b/s/i = 8/16/32 bits con signo; ub/us/ui sin signo; f float; d double."],
["Primitivas", "Solo puntos, líneas y triángulos con sus variantes: `GL_POINTS`, `GL_LINES` (pares), `GL_LINE_STRIP`, `GL_LINE_LOOP` (cierra), `GL_TRIANGLES`, `GL_TRIANGLE_STRIP` (N−2 triángulos, compensa el sentido), `GL_TRIANGLE_FAN` (el primer vértice es fijo)."],
["glDrawArrays", "`glDrawArrays(mode, first, count)`: count son VÉRTICES, no triángulos. `(GL_TRIANGLES, 3, 6)` = vértices 3 a 8 = 2 triángulos."],
["Pipeline resumido", "Leer vértices → vertex shader → ensamblar primitivas → rasterizar → fragment shader → framebuffer → pantalla."],
["Documentación", "khronos.org (quick reference card de OpenGL 4.6)."]
]);
B.resumen("GLSL", [
["Escalares", "`bool`, `float` (32 bits IEEE-754), `double` (64), `int` (32 con signo, complemento a 2), `uint`."],
["Vectores", "`vecN` float, `dvecN` double, `ivecN` int, `uvecN` uint, `bvecN` bool (N = 2, 3, 4)."],
["Matrices", "Solo de float (`mat2`…`mat4`, `mat2x3`…) o double (`dmat…`). No existen matrices de enteros. `matCxR` = C columnas y R filas. Acceso `m[columna][fila]`: `m[1]` es la 2.ª columna."],
["Constructores", "`vec3(1.0)` = (1,1,1) · `vec4(1.0, foo)` con foo vec3 = (1, foo.x, foo.y, foo.z) · `mat4(1.0)` = identidad."],
["Swizzling", "`v.zx` es un vec2 · `a.wzyx = b.wzyx` copia igual · `a = b.wzyx` guarda en a b invertido · `s.wzyx = vec4(1,2,3,4)` → s = (4,3,2,1) · `s.zx = vec2(3,5)` → z=3, x=5 · `vec2.z` es error · `a.xx = …` como destino es error."],
["length()", "En un array, nº de elementos; en `mat4`, `c.length()` = 4 columnas y `c[0].length()` = 4."],
["Calificadores", "`uniform`: de la aplicación a cualquier shader, igual para todo el dibujo (matrices, luces, color) · `attribute`: por vértice, solo al vertex shader (posición, normal, UV); en 1.30+ es `in` · `varying`: del vertex al fragment, interpolada; en 1.30+ `out` en el vertex e `in` en el fragment."],
["Funciones", "`normalize`, `length`, `distance`, `dot` (coseno si son unitarios), `cross` (perpendicular), `reflect(I, N)` (vector R; usa `-L`), `refract(I, N, eta)`, `mix(x,y,t) = x(1−t)+yt`, `clamp`, `step(edge,x)`, `pow`, `max`. Trigonometría en radianes (`radians()`)."],
["Otros", "`precision mediump float` = precisión media · geometry shaders: generan geometría (fuera del temario) · bucles y condicionales como en C++."]
]);
B.resumen("SH", [
["Vertex shader", "Una vez por VÉRTICE. Escribe obligatoriamente `gl_Position` (coordenadas de recorte) = P · V · M · posición."],
["Fragment shader", "Una vez por FRAGMENTO (píxel) generado al rasterizar. Escribe `gl_FragColor` (legacy; en versiones nuevas, una variable out). Si es complejo, cuesta mucho."],
["Orden de matrices", "`gl_Position = u_ProjectionMatrix * u_MVMatrix * a_Position`. En C++: `modelView = viewMatrix * modelMatrix`. Después, la división por w da las NDC."],
["Normales", "`normalize(vec3(u_MVMatrix * vec4(a_Normal, 0.0)))`: w = 0 para que la traslación no afecte. Con escala no uniforme: inversa transpuesta de la parte lineal de la ModelView."],
["Shader base", "Luz fija `vec3(0, 100, -70)` en espacio de cámara (se mueve con ella) · ambient = 0.15 · `max(dot(N, L), 0.0)` · atenuación `1/(0.3 + 0.1d + 0.01d²)` · `v_Color = u_Color * intensity` y el fragment copia v_Color → Gouraud."],
["Valores por defecto", "Un vec4 que recibe 2 componentes queda (x, y, 0.0, 1.0); con 3 → w = 1."],
["glUniform*", "Matriz: `glUniformMatrix4fv(loc, 1, GL_FALSE, ptr)` (GL_FALSE: GLM ya es por columnas) · color RGBA: `glUniform4fv` · int o sampler: `glUniform1i` · double: `glUniform1d` · array de 3 vec3: `glUniform3fv(loc, 3, ptr)`."],
["Handlers", "Nombres idénticos (sensibles a mayúsculas) → `attrib()/uniform()` (location) → enviar → dibujar. Un nombre mal escrito da −1 y se ignora sin error."],
["glVertexAttribPointer", "`(index, size, type, normalized, stride, pointer)`. STRIDE = 32 bytes (8 floats). Posición `modelo`, normal `modelo + 3`, UV `modelo + 6`. Hay que llamar a `glEnableVertexAttribArray`; si no, el attribute toma un valor constante."],
["Cambiar de programa", "`glUseProgram` elige el programa. Cada programa tiene sus locations y sus valores de uniforms: al cambiar, se vuelven a pedir los handlers y se habilitan los attributes."]
]);
B.resumen("MOD", [
["3DS", "Formato binario de Autodesk por chunks: 0x4D4D MAIN, 0x3D3D OBJMESH, 0x4000 OBJBLOCK, 0x4100 TRIMESH, 0x4110 vértices, 0x4120 caras, 0x4140 UV, 0x4150 suavizado."],
["Límites", "65 535 vértices y triángulos por malla (2¹⁶ − 1, unsigned). Varias mallas se unen. Las normales no vienen precisas: se recalculan con los grupos de suavizado."],
["8 floats", "(x, y, z, A, B, C, s, t): posición (3) + normal (3) + UV (2). num_vertices = caras × 3, sin índices."],
["Exportar", "Blender → .3ds con Z Forward, Y Up (Y vertical y Z hacia nosotros). Load3DS no cambia ejes. Las ruedas se exportan aparte para girarlas."],
["Estructura", "`main.cpp` ventana y callbacks · `TPrimitiva` instancia (geometría + transformación) · `TEscena` OpenGL, cámara y colecciones · `TGui` interfaz GLUI · `Shader`/`Program` compilan y enlazan."],
["Añadir un objeto", "`#define X_ID` → case en el constructor (Load3DS, una vez) → case en Render (Model, MV, color, attribs, draw) → `new TPrimitiva` + tx, ty, tz + `AddObject` en CrearEscenario."],
["Errores frecuentes", "Cargar geometría en cada frame · mover tocando vértices en lugar de la Model · olvidar la View · grados en `glm::rotate` · escala no uniforme sin corregir normales."]
]);
B.resumen("TRF", [
["Orden", "Se escribe al revés de como se aplica: `translate` → `rotate` → `scale` en código da M = T·R·S, y el vértice se escala, se rota y se traslada."],
["Pipeline", "p_clip = P · V · M · p_local. ModelView = View · Model."],
["Unidades", "`glm::rotate`, `glm::perspective` (fovy), `std::sin/cos` y GLSL: radianes. `glRotatef`: grados. `glm::perspective(45.0f, …)` sin radians = 45 rad."],
["Giro del coche", "gc orientación del coche · gr dirección de las delanteras · rr rodadura · de semieje · det batalla. Delanteras: gc + gr absoluto; si heredan la matriz del coche, solo gr local (no aplicar gc dos veces)."],
["Avance", "`tx += desp·sin(gc)`, `tz += desp·cos(gc)`. gc = 0 → +Z; gc = 90° → +X. Rodadura: ángulo = desp / radio."],
["Posiciones", "Referencia: centro del eje delantero. Rueda izq. (de·cos gc, −de·sin gc); der. (−de·cos gc, de·sin gc); eje trasero (−det·sin gc, −det·cos gc). gr no mueve los centros. Ackermann no es necesario."],
["Jerarquía de rueda", "`cocheMatrix · T(rueda) · Ry(gr) · Rx(rr)`: primero rueda, luego se orienta, luego se coloca."]
]);
B.resumen("CAM", [
["Cámara = View", "`glm::lookAt(eye, center, up)`. Cambiar de cámara = cambiar viewMatrix; los objetos conservan su Model. La cámara de OpenGL mira hacia su −Z."],
["up", "Solo fija el giro alrededor de la mirada. No puede ser paralelo a center − eye."],
["Aérea", "eye = (tx, ty + h, tz), center = (tx, ty, tz), up = (0, 0, −1) (fija al mundo) o f (el coche siempre hacia arriba). Nunca (0, 1, 0)."],
["Seguimiento", "f = (sin θ, 0, cos θ); eye = P − d·f + (0, h, 0); up = (0, 1, 0). gc = 0 → eye en (tx, ty+h, tz−d); gc = 90° → (tx−d, ty+h, tz)."],
["Selector", "cam: 0 libre (GLUI), 1 seguimiento, 2 aérea; se calcula en TEscena::Render antes de dibujar. Sin coche seleccionado hay que controlarlo (si no, puntero nulo)."],
["Base de la cámara", "v = (c − l)/|c − l| (+Z cámara) · r = u' × v normalizado · u = v × r."]
]);
B.resumen("PRY", [
["Principio", "Model = objeto, View = observador, Projection = familia. Las vistas se hacen con V (y P), nunca rotando modelos. Se definen respecto a los ejes globales."],
["Perspectivas", "Misma `glm::perspective(radians(fovy), aspect, near, far)` para 1, 2 y 3 PF; cambia la View: 1 PF c = (0,0,d) · 2 PF c = d(sin θ, 0, cos θ) · 3 PF añade elevación φ."],
["Ortográficas", "`glm::ortho(l, r, b, t, n, f)`. Planta c = (0,d,0) con up (0,0,−1) · alzado c = (0,0,d) (misma V que 1 PF) · perfil c = (d,0,0)."],
["Axonométricas", "Ortográficas con la cámara girada: isométrica (d,d,d), los tres factores ≈ 0,816 (45° y ≈ 35,264°) · dimétrica (a,b,a), p. ej. (1,2,1): 0,913 / 0,577 / 0,913 · trimétrica (a,b,c). Factor C_i = √(1 − v_i²)."],
["Oblicuas", "Vista frontal + cizalla + ortho: `P = Po · H(L, α)`. Rotar la cámara con ortho sigue siendo ortográfica. `H[2][0] = −L·cos α`, `H[2][1] = −L·sin α` (m[col][fila]; negativos porque z_eye < 0)."],
["Caballera, Cabinet y general", "Caballera L = 1 (β = 45°) · Cabinet L = 1/2 (β = arctan 2 ≈ 63,435°) · general L = cot β, con α y L modificables."],
["Perspectiva y w", "Última fila (0, 0, −1, 0) → w = −z_eye; dividir por w hace pequeño lo lejano. aspect = tw / th de `get_viewport_area`."]
]);
B.resumen("EST", [
["Z-buffer", "`glEnable(GL_DEPTH_TEST)` y limpiar con `GL_DEPTH_BUFFER_BIT` cada frame. Sin él, gana el orden de dibujo."],
["Culling", "`glEnable(GL_CULL_FACE)` + `glCullFace(GL_BACK | GL_FRONT | GL_FRONT_AND_BACK)`. Por defecto desactivado; si se activa, GL_BACK. FRONT_AND_BACK: no se dibuja ningún triángulo."],
["Sentido", "`glFrontFace(GL_CCW)` (por defecto, antihorario) o `GL_CW`. Se mira el triángulo proyectado; se nota con el culling. No cambia las normales. Con CW se ve el interior de los modelos."],
["Culling ≠ z-buffer", "El back-face culling no resuelve la ocultación entre objetos. En un cubo se ven como mucho 3 caras; una cara es visible si su normal mira al observador."],
["Modos", "`glPolygonMode(GL_FRONT_AND_BACK, GL_FILL | GL_LINE | GL_POINT)`: sólido, alámbrico, solo vértices. Ojo: GL_POINT, no GL_POINTS."],
["Blending", "`glEnable(GL_BLEND)` + `glBlendFunc(GL_SRC_ALPHA, GL_ONE_MINUS_SRC_ALPHA)` = transparencia. Opacos primero; transparentes después, de lejos a cerca."]
]);
B.resumen("STN", [
["Qué es", "Un entero por píxel (normalmente 8 bits: 0–255). 0 = fondo y no seleccionables → 255 IDs. Ventana con `GLUT_STENCIL`; bits con `glGetIntegerv(GL_STENCIL_BITS)`."],
["Inicialización (una vez)", "`glEnable(GL_STENCIL_TEST)` · `glStencilMask(0xFF)` · `glClearStencil(0)` · `glStencilOp(GL_KEEP, GL_KEEP, GL_REPLACE)`."],
["glStencilOp", "(falla stencil, pasa stencil y falla profundidad, pasan los dos). REPLACE solo cuando pasan los dos → queda el ID del objeto VISIBLE. Por defecto es KEEP, KEEP, KEEP: no se escribe nada."],
["Cada frame", "`glClear(… | GL_STENCIL_BUFFER_BIT)` · `glStencilFunc(GL_ALWAYS, 0, 0xFF)` para la ciudad · `glStencilFunc(GL_ALWAYS, ID, 0xFF)` antes de cada coche."],
["Máscaras", "El 3.er parámetro de glStencilFunc es máscara de COMPARACIÓN; la de ESCRITURA es `glStencilMask`. Marcador: `glStencilMask(0x00)` … `glStencilMask(0xFF)`. Si no se restaura, tampoco se limpia con glClear."],
["Pick3D", "`readY = glutGet(GLUT_WINDOW_HEIGHT) − 1 − mouse_y` (sin «+81») · comprobar el viewport · `glReadPixels(x, y, 1, 1, GL_STENCIL_INDEX, GL_UNSIGNED_INT, &id)`. Fuerza sincronización CPU-GPU: solo al hacer clic, una vez (GLUT_DOWN)."],
["Después", "Sincronizar la interfaz (`set_int_val`) y mostrar un marcador. Test desactivado → glStencilFunc no escribe nada. Con el test activado y `glStencilFunc(GL_ALWAYS, 1, 0xFF)`, el Daypo marca «rellena con 1»."]
]);
B.resumen("LUZ", [
["Phong", "I = Ia·ka + Σ Il·[kd·max(N·L, 0) + ks·max(R·V, 0)^n]. Ambiental: sin dirección, una vez. Difusa (Lambert): no depende del observador. Especular: sí depende (V)."],
["En GLSL", "`R = reflect(-L, N)`; `pow(max(dot(R, V), 0.0), n)`. Normalizar para que dot sea el coseno. n grande = brillo pequeño y concentrado (metal)."],
["Atenuación", "f(d) = 1/(a0 + a1·d + a2·d²). Diapositiva 2026: multiplica difusa y especular (Wuolah: solo difusa). Blinn-Phong: H = L + V normalizado, N·H."],
["Requisitos P2", "Especular (1.11) · ambiental regulable (1.12) · ≥ 3 luces puntuales movibles en X, Y, Z con intensidad (1.13) · ≥ 3 materiales (ka, kd, ks, n) en distintos objetos (1.14) · plano, Gouraud y Phong (1.16)."],
["Plano", "Calificador `flat` (flat out / flat in, `#version 130`): todo el triángulo usa el valor de un vértice (el último, provoking vertex)."],
["Gouraud", "Luz en el vertex shader, se interpola el resultado. Pierde o deforma los brillos que caen dentro del triángulo (bandas de Mach)."],
["Phong (sombreado)", "Se interpolan las normales y la luz se calcula en el fragment shader; hay que renormalizar. Mejor resultado, más coste. ≠ modelo de iluminación de Phong."],
["Implementación", "Un programa de shaders por modo y `glUseProgram` del elegido. Luces del mundo → multiplicarlas por la View si se ilumina en espacio de cámara."]
]);
B.resumen("TEX", [
["Coordenadas", "(s, t) normalizadas de 0 a 1, sea cual sea el tamaño. Tamaño de la imagen: potencia de 2 (respuesta de examen). UV > 1 + `GL_REPEAT` = baldosas."],
["Carga (una vez)", "`glGenTextures` → `stbi_load(ruta, &w, &h, &ch, 0)` (0 = canales originales) → `glBindTexture` → `glPixelStorei(GL_UNPACK_ALIGNMENT, 1)` → `glTexImage2D` (GL_RGB o GL_RGBA según ch) → filtros → `glGenerateMipmap` → `stbi_image_free`."],
["stb_image", "`#define STB_IMAGE_IMPLEMENTATION` una sola vez en el proyecto. Si sale invertida: `stbi_set_flip_vertically_on_load(true)` antes de cargar."],
["Filtrado", "Magnificación (un texel cubre varios píxeles): solo NEAREST o LINEAR. Minificación: también los 4 de mipmap. `GL_LINEAR_MIPMAP_LINEAR` = trilineal; como MAG_FILTER no es válido. Los mipmaps evitan el parpadeo lejano."],
["Al dibujar", "`glActiveTexture(GL_TEXTURE0)` (unidad) → `glBindTexture` (textura a esa unidad) → `glUniform1i(sampler, 0)` (el sampler2D guarda la UNIDAD) → `glVertexAttribPointer(aUV, 2, …, STRIDE, modelo + 6)`."],
["Shaders", "`attribute vec2 a_UV` → `v_UV = a_UV` → interpolada → `texture2D(u_Texture, v_UV)` (en 1.30+, `texture`). Se combina: color = texel · luz."]
]);
B.resumen("GUI", [
["Callbacks GLUT", "`glutMouseFunc(button, state, x, y)` (GLUT_DOWN/UP) · `glutMotionFunc` (con botón pulsado) · `glutPassiveMotionFunc` (sin botón) · `glutKeyboardFunc` (ASCII) · `glutSpecialFunc` (flechas) · `glutIdleFunc` · `glutReshapeFunc` (viewport y aspect)."],
["Detalles", "Ratón con origen arriba a la izquierda · `glutGetModifiers` solo dentro de callbacks de entrada · `glutPostRedisplay` pide redibujar · `glutSwapBuffers` intercambia buffers (doble buffer = sin parpadeo)."],
["Requisito 1.6", "Izquierdo = rotar · Mayús + izquierdo = trasladar · derecho = zoom/escalado · Ctrl = eje Z. Actúa sobre la vista, nunca sobre la geometría."],
["GLUI", "Live variables enlazadas a controles; si cambian desde el código, sincronizar (`sync_live`, `set_int_val`). `get_viewport_area` da el área libre para OpenGL."]
]);
B.resumen("TEO", [
["Tema 8", "Rápido de Phong: Phong en los extremos y Gouraud en los intermedios · H-test positivo → Phong · luces dirigidas → Warn · difusa → Lambert · mejores resultados → Phong."],
["Tema 10", "Profundidad de campo: rayos agitados a través de una lente con plano focal · penumbras: muestreo estocástico del haz de luz · motion blur: del tiempo · octrees: coherencia espacial · buffer de luz y rayo al foco: sombras · ocultación implícita (sin z-buffer ni culling)."],
["Tema 4", "Paralelas: DP ⟂ PP o no (ortográficas/oblicuas) · ortográficas: DP paralela a un eje o no (planta, alzado, perfil / axonométrica) · perspectivas: número de ejes que corta el PP (puntos de fuga)."],
["Tema 5", "Cohen-Sutherland: acepta si OR = 0000, rechaza si AND ≠ 0000, si «votan distinto» calcula intersecciones · Cyrus-Beck: P(t) = P0 + (P1 − P0)t para obtener t de cada frontera; N·D = 0 → paralela."],
["Temas 1, 3 y 7", "Coordenadas homogéneas · stencil de 8 bits por píxel · doble buffer contra parpadeos · z-buffer con dos arrays (intensidad y profundidad)."]
]);
B.resumen("TRAMPAS", [
["Q7 de Wuolah", "Dice «attributes» para enviar un color o una matriz a los shaders: es UNIFORM."],
["Q22 y Q26", "La palabra es `gl_FragColor` (no «GL_Frag_Color») y la función `glUniformMatrix4fv` (no «…4fr»)."],
["Q36", "`a = b.wzyx` guarda en a el vector b invertido; Wuolah lo explica al revés."],
["Q31", "Para un double, la función es `glUniform1d` (Wuolah escribe «glUniform1»)."],
["Q34", "`glStencilFunc(GL_ALWAYS, 1, 0xFF)`: en el test se marca «rellena con 1», pero solo se escribe si glStencilOp tiene REPLACE y en los píxeles que se dibujan."],
["Atenuación", "Wuolah (Tema 8): solo difusa. Diapositiva 2026: difusa y especular. En el Daypo, marca «difusa y especular»."],
["Tamaño de texturas", "Se marca «potencia de 2», aunque OpenGL moderno admite otros tamaños."]
]);
