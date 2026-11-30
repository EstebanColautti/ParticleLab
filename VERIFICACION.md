# Verificación de ParticleLab

Iniciada el 20 de octubre de 2026; actualizada el 29 de noviembre de 2026. Las secciones siguen el orden en que se hicieron los cambios.

## Automatización
30 pruebas aprobadas: estado inicial y proporcionalidades; entradas inválidas; partículas acotadas; invariantes de prácticas; CSV; velocidad según masa y temperatura; retos; comparación; bomba y balón; botella y globo; identidad de situaciones; avance de prácticas; reanudación; persistencia y sesiones corruptas; serie inicial y variable de la gráfica en Resultados; formato de cifras y marcas de eje; resumen de series y curva del modelo; práctica de Charles; importación de CSV sin duplicados; autoevaluación de Aprende; olla, llanta y globo soplado; intervalos de las situaciones con Personalizar; escala del globo; referencia corrupta; validación de situaciones, gases y números al importar. Sintaxis de los módulos revisada con Node.js.

## Comprobaciones en navegador
- Portada independiente sin campos, Canvas ni tablas; entrada a Situaciones y al simulador.
- Arrastre real del émbolo de 0.45 a 0.29 L; la presión y la comparación se actualizaron. Flechas y botones Empujar/Tirar también funcionaron.
- Añadir aire al balón: n pasó de 0.21 a 0.24 mol y P de 1.01031 a 1.15464 atm.
- Calentar la botella: de 20 a 25 °C, P = 1.01776 atm. Cambiar a kelvin mostró 298.15 K sin alterar el estado.
- Globo: de 20 a 60 °C aumentó V de 2 a unos 2.273 L, manteniendo P = 1 atm. La gráfica mostró V frente a T y V/T constante.
- Resultados separó las series por situación. Se descargó y leyó el CSV con gas y situación.
- A iguales condiciones, He mostró unos 1367 m/s y Ar 433 m/s, conservando P. Se activó el seguimiento de una partícula.
- Duplicar T mostró comparación 2.00×. Los tres retos se resolvieron en interfaz, con contador 3/3; la respuesta incorrecta dio orientación y las constantes quedaron bloqueadas.
- Las prácticas originales completaron sus cinco condiciones durante la revisión del asistente.
- Datos y escenario persistieron al navegar y recargar. Se revisó móvil sin desbordamiento horizontal.
- Logo abstracto aplicado en cabeceras, portada, pies y favicon, con SVG entregable.

## Límites
Las pruebas comprueban software y coherencia algebraica, no objetos físicos reales ni mejoras de aprendizaje. No se ha realizado una auditoría completa con lectores de pantalla ni pruebas en múltiples dispositivos físicos. La animación es ilustrativa y no obtiene presión de impactos. Los límites de cada aproximación están en Aprende y Sobre esta situación.
## Ampliación de personalización
- Cinco pruebas nuevas: relajación térmica exponencial; válvula cerrada y flujos en ambos sentidos; equilibrio de globo a presión exterior; mezcla y unidades; independencia de controles visuales y recuperación de configuración inválida.
- Las nueve soluciones de retos se verifican automáticamente y respetan sus constantes.
- Navegador: globo a 0.5 atm duplicó su volumen; mezcla con 50 % He actualizó masa y rapidez; intervalo cálido de 20 s actualizó temperatura y tamaño.
- Bomba comprimida de 0.5 a 0.25 L: abrir válvula redujo presión desde 202.79 a 101.78 kPa; dos registros se exportaron y leyeron con las 14 columnas completas.
- Menús personalizados de Gas, Situación y Unidad de lectura: selección con ratón y teclado; menú dentro de modal funcional.
- Personalización móvil revisada con ancho de 390 px solicitado; panel desplazable, botones inferiores accesibles y menú de unidades dentro de pantalla.
- Entrada vacía en presión exterior mostró error y bloqueó simular sin cambiar el estado.
- Tarjeta Tarde al sol aplicada, reto al azar iniciado; variables físicas bloqueadas en el reto y opciones visuales disponibles.
- Salir desde Vista no avanzó el tiempo físico; preferencias visuales persistieron tras recarga.

## Revisión del 29 de noviembre de 2026
- Código formateado con Prettier, sin cambios de comportamiento.
- Resultados abre una serie con datos y muestra el conteo por serie. Comprobado con 5 registros de Boyle y la última situación en globo.
- Exploración libre grafica contra la variable que cambió. Comprobado con 3 registros variando T y V seleccionado.
- El botón °C/K tiene un nombre accesible que empieza con su texto visible. axe-core no reporta violaciones en simulador, resultados ni portada.
- Tamaño mínimo de texto: 11 px en etiquetas en mayúsculas y 12–13 px en el resto. Sin desbordamiento horizontal a 375 y 1280 px.
- Presiones en pantalla con cuatro cifras significativas y ejes con marcas redondas. Tablas y CSV sin cambios.
- Resultados muestra el promedio de la cantidad constante, su variación y el valor del modelo, con la curva teórica discontinua. Boyle con 5 registros: PV = 0.4923 atm·L, variación 0.00 %. Ver P vs. 1/V dibuja una recta por el origen.
- La gráfica se descarga en PNG y SVG con fondo y fuente incluidos.
- El enlace al código apunta al repositorio; se retiró el ZIP con una versión anterior.
- GitHub Actions corre `npm test` en cada push y publica `dist/` en GitHub Pages.
- Portada con propósito, tres accesos (situaciones, prácticas y retos), animación decorativa que se detiene con movimiento reducido y enlace al repositorio en el pie de todas las páginas. El acceso a retos abre la lista en el simulador.
- Simulador a 375 px: el recipiente mide 230 px de alto y una barra fija muestra presión, variable y Guardar cuando el panel de presión sale de la pantalla; se oculta cuando ambos están visibles. Sin desbordamiento horizontal.
- Las prácticas parten de 25 °C, 10 L y 0.40 mol (0.9786 atm). Boyle va de 1.957 a 0.3914 atm. Las tablas del apoyo académico y el CSV de muestra se recalcularon.
- Práctica de Charles: cinco temperaturas de 200 a 400 K a 1 atm. El simulador muestra P = 1.000 atm y V de 6.565 a 13.13 L; Resultados grafica V frente a T desde 0 K con V/T = 0.03282 L/K.
- Los datos se guardan en localStorage con la clave `particlelab-session-v3` (si no está disponible, en sessionStorage). Importar un CSV exportado agregó la fila nueva y no duplicó las existentes.
- Prácticas aparece en el menú de todas las páginas; a 375 px el menú pasa a dos líneas sin desbordarse.
- La fuente Lora se sirve desde `dist/fonts/` (latín y latín extendido, normal y cursiva); el sitio no hace peticiones a Google Fonts.

## Bloque 7: dibujos, tema claro, impresión y Aprende
- Bomba con cilindro graduado, manguera y manija en T; balón con costuras y válvula; botella con cuello, rosca y tapa; globo con nudo y cordel.
- Tema claro con la luminosidad invertida de la paleta; se conserva al recargar y al cambiar de página, y el recipiente se redibuja con los colores nuevos.
- Imprimir en Resultados usa tema claro y oculta menú, botones y avisos; al cerrar la vista de impresión vuelve el tema anterior.
- Personalizar a 1100 px o más se abre al lado del recipiente sin fondo oscurecido.
- Aprende muestra cuatro minigráficas SVG con título y descripción accesibles: cuatro columnas en escritorio y dos a 375 px, sin desbordamiento horizontal.
- Autoevaluación: con una respuesta correcta, una incorrecta y cuatro sin responder, el puntaje fue 1 de 6 y cada pregunta mostró su explicación. Reiniciar ocultó las explicaciones.
- axe-core no reporta violaciones en Aprende en tema oscuro ni claro, con la autoevaluación calificada.

## Ajustes finales
- Acento del tema claro aclarado a #5e44a0: contraste 6.8:1 sobre el fondo y 5.2:1 con el texto de los botones principales. axe-core no reporta violaciones en las seis páginas en tema claro.
- PNG y SVG de la gráfica incrustan Lora como data URL; el PNG rasterizado difiere del dibujado sin la fuente, así que ya no cae en la serif del sistema.
- Workflows actualizados a versiones de las acciones que usan Node 24.
- Tema claro en beige: los neutros pasan de lavanda a beige en OKLCH conservando su luminosidad; las selecciones mantienen un lavanda suave y el acento violeta, complementario del beige. Helio en terracota y argón en verde azulado. axe-core no reporta violaciones en las seis páginas en ambos temas.
- El logo tiene una versión para el tema claro (`logo-claro.svg`) que se aplica en cabecera, portada, pie y Personalizar; la barra del navegador móvil usa el color de fondo de cada tema.
- Oxígeno (O₂, 31.998 g/mol) como quinto gas: a 300 K da unos 484 m/s, algo menos que el aire, y la misma presión ideal que los demás.
- Flecha de los menús desplegables en SVG, centrada; gira al abrir.
- Partícula seguida y su rastro con color propio por tema (naranja con borde claro en tema claro).
- Animaciones de entrada de páginas, tarjetas y paneles, menús, Personalizar, acordeones, explicaciones de la autoevaluación, pulso de la presión y del contador de Resultados, curvas de Aprende dibujadas al entrar en pantalla y fundido al cambiar de tema. Con movimiento reducido se desactivan; al imprimir, las curvas se muestran completas.
- Barra de desplazamiento con los colores del tema.
- axe-core sin violaciones en las seis páginas y ambos temas, medido al terminar las animaciones.

## Distribución
- Cabecera, títulos y márgenes más compactos. A 1366×768, Guardar este momento queda a 694 px (antes 888 px, fuera de la pantalla): está arriba de la explicación del cambio y el panel de controles se queda fijo al desplazarse en escritorio.
- Acciones del simulador agrupadas: Personalizar y Retos a la izquierda, Comparar a la derecha.
- A 375 px la cabecera mide 92 px (antes 230 px): logo y tema en una fila, menú deslizable debajo con la página actual centrada y un desvanecido que desaparece al llegar al final.
- La tabla de Resultados, que se desliza en móvil, recibe foco con teclado.
- axe-core sin violaciones en las seis páginas, ambos temas, a 375 y 1366 px; sin desbordamiento horizontal.

## Más situaciones y halos en tema claro
- Tres situaciones nuevas. Olla a presión: de 20 a 120 °C, V = 4 L, P sube de 1.000 a 1.341 atm (a 70 °C, 1.171 atm), con fuego que crece con la temperatura. Llanta en un día frío: V = 20 L, a −20 °C P = 0.8636 atm. Soplar un globo: n de 0.04 a 0.2 mol a P = 1 atm; con cuatro registros V/n = 24.06 L/mol, igual a RT/P, y Resultados grafica V frente a n.
- Las situaciones declaran su comportamiento (`kind`: émbolo, rígido o flexible) aparte del dibujo; Personalizar, Resultados y el entorno usan ese campo. Pruebas nuevas para las tres situaciones y para V/n.
- Situaciones muestra siete tarjetas; la última ocupa todo el ancho.
- Tema claro: halos violeta en partículas (tonos más luminosos que el núcleo), paredes del recipiente, botones principales, menú y pestañas activas, cifra de presión, logo, íconos y paneles. El tema oscuro no cambia; al imprimir no hay halos.
- El menú ya no se parte en dos líneas entre 701 y 1100 px con el botón "Tema oscuro".
- Contador de Resultados en tema claro oscurecido a #46307f (5.4:1).
- axe-core sin violaciones en las seis páginas y las tres situaciones nuevas, en ambos temas, a 375, 1024 y 1366 px; sin desbordamiento horizontal.

## Correcciones de la revisión de calidad
- Dos pestañas del simulador con una medición cada una guardan los dos registros (antes se perdía uno). Las pestañas comparten registros y retos; cada una conserva su situación y variables.
- Olla de −20 a 120 °C y llanta de −40 a 60 °C, para cubrir la temperatura ambiente de Personalizar. Con Frío de montaña la olla queda en 1.81 °C y con Tarde al sol la llanta en 44.32 °C, ambos válidos. El entorno detiene la variable de la situación en su borde: con válvula abierta y 0.5 atm afuera, el balón para en 0.15 mol y muestra un aviso.
- El globo soplado usa una escala de 11 L (peor caso 10.9 L) y ningún dibujo rebasa el lienzo.
- Una referencia corrupta en el almacenamiento se descarta al cargar; el simulador se dibuja completo y conserva los registros.
- 30 pruebas; nuevas para intervalos con Personalizar, escala del globo y referencia corrupta.

## Limpieza de la revisión
- Quitadas 73 líneas de CSS sin uso (`.home-symbol`, `.brand-icon`); el logo de la portada recibe el halo del tema claro.
- Las situaciones ya no declaran un `step` propio: botones y teclado usan los pasos de Personalizar.
- Importar CSV rechaza situaciones y gases desconocidos y valores no numéricos, con el número de fila.
- Neón con color propio (amarillo pálido en oscuro, ocre en claro); antes era igual al aire.
- En pausa la animación no redibuja: 0 dibujos en 4 s; un cambio de estado provoca uno.
- Etiqueta del recipiente a 12 px. La página de prácticas se titula "Prácticas". Cada página tiene su propia descripción.
- axe-core sin violaciones en siete vistas, ambos temas, a 375 y 1366 px.

## Documentación y CI
- Capturas de `docs/capturas/` rehechas con Chrome a 1280×760 (antes eran JPEG con extensión .png y mostraban un menú y unos valores antiguos).
- Gas por defecto: aire (antes neón). La portada y el simulador libre vuelven a mostrar partículas lavanda; las sesiones guardadas conservan su gas. CSV de muestra regenerado.
- El CI comprueba el formato con Prettier además de correr las pruebas.

## CSS consolidado
- `style.css` pasa de 3074 a 2939 líneas: un solo bloque por consulta de medios (antes había 10 de `max-width: 700px`) y 38 reglas con selector repetido unidas en una. Se quitaron cuatro declaraciones que otras reglas ya anulaban.
- Comprobado con los estilos calculados de cada elemento y pseudoelemento en 132 vistas (seis páginas y cuatro estados del simulador, ambos temas, 375 a 1600 px, impresión de Resultados, con y sin movimiento reducido, Personalizar abierto): sin diferencias. No cubre estados `:hover` y `:focus`, pero ninguna regla unida los usa.

## Segunda pasada de calidad
- Recorrido completo con Playwright a 320 y 1366 px: siete situaciones, práctica de Boyle, Resultados, exportar, borrar e importar CSV, PNG y SVG, un reto, la autoevaluación, tema persistente, sin desbordamiento, foco visible, sin errores de consola ni peticiones externas.
- html-validate: solo avisos de estilo (botones sin `type`, encabezados que llena el JS).
- axe-core en los diálogos (retos, Personalizar en sus tres pestañas, borrar serie), ambos temas, a 375 y 1366 px: sin violaciones. Antes, con Personalizar acoplado, su cabecera y su pie contaban como un segundo banner y un segundo pie de página.
- En móvil el pie de Personalizar ya no hereda el relleno inferior de 90 px del pie del simulador.
- Imprimir Resultados en tema oscuro vuelve al oscuro aunque Chrome repita `beforeprint`.
