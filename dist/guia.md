# ParticleLab · Guía de uso

## Empieza con algo cotidiano
La portada explica el propósito y ofrece tres caminos: situaciones cotidianas, prácticas guiadas y retos rápidos. En una situación, usa el objeto:

| Situación | Acción | Qué permanece constante |
|---|---|---|
| Bomba de bicicleta | Arrastra el émbolo, o pulsa Empujar y Tirar | Temperatura y cantidad de aire |
| Inflar un balón | Pulsa Añadir aire o Sacar aire | Volumen y temperatura |
| Botella al sol | Pulsa Calentar o Enfriar | Volumen y cantidad de aire |
| Globo que se calienta | Cambia la temperatura y observa cómo crece | Presión y cantidad de aire |
| Olla a presión | Pulsa Calentar o Enfriar, de −20 a 120 °C | Volumen y cantidad de aire |
| Llanta en un día frío | Pulsa Enfriar o Calentar, de −40 a 60 °C | Volumen y cantidad de aire |
| Soplar un globo | Pulsa Soplar o Soltar aire | Presión y temperatura |

También puedes usar el deslizador o escribir el valor. Las demás variables se muestran pero no se editan. **Sobre esta situación** explica las simplificaciones. La presión es absoluta y calculada con el gas ideal, no una lectura de manómetro.

## Menú
- **Inicio:** propósito del laboratorio y accesos a situaciones, prácticas y retos.
- **Simulador:** volver al objeto o estado que estabas usando.
- **Situaciones:** elegir otro contexto o explorar sin escenario.
- **Prácticas:** las cuatro prácticas guiadas (Boyle, presión y temperatura, cantidad de gas y Charles).
- **Resultados:** consultar cada serie, comparar con el modelo, descargar la gráfica o los datos, o borrar una serie.
- **Aprende:** la ecuación, cuatro minigráficas (Boyle, presión–temperatura, presión–cantidad y Charles), fundamentos, límites, fuentes y una autoevaluación de seis preguntas.

## Temperatura, gases y movimiento
La temperatura se muestra inicialmente en °C. El botón °C/K cambia la unidad sin cambiar el estado físico; el cálculo siempre usa kelvin. Tablas y CSV conservan T_K.

Puedes comparar aire idealizado, helio, neón, argón y oxígeno. A iguales T, V y n la presión ideal es la misma; la masa cambia la velocidad cuadrática media calculada. Los colores son ilustrativos.

En el teléfono el menú se desliza hacia los lados y el botón de tema queda junto al logo. Cuando la presión o el botón de guardar salen de la pantalla, una barra fija abajo los repite junto con la variable que estás cambiando.

**Seguir una partícula** destaca un punto y su rastro. **Pausar** detiene solo la animación, y en Opciones puedes reducir el movimiento. La velocidad en m/s es la predicción 3D; la animación usa una escala visual.

El número de puntos crece con n, pero es ilustrativo: no es el número de moléculas ni proporcional a él.

## Comparar y guardar
Cada situación empieza con una referencia. Puedes actualizarla con **Comparar con este estado** y quitarla con ×. El panel compara presiones; en los globos compara volúmenes, porque la presión permanece constante.

**Guardar este momento** registra el estado. **Ver mis resultados** abre su serie; si está vacía, abre la última con datos. El selector muestra cuántos registros tiene cada serie. Los globos grafican V: frente a T el que se calienta y frente a n el que se sopla. Las demás muestran P frente a la variable que cambió. En exploración libre, si los registros cambian más de una variable, la gráfica lo advierte. Debajo de la gráfica aparece el promedio de la cantidad constante (PV, P/T, P/n, V/T o V/n), su variación entre registros y el valor que predice el modelo. La línea discontinua es la curva del modelo. En las series que cambian el volumen, **Ver P vs. 1/V** muestra la relación como una recta. **↓ PNG** y **↓ SVG** descargan la gráfica.

En pantalla, presiones y comparaciones usan cuatro cifras significativas. Tablas y CSV conservan la precisión completa.

**⎙ Imprimir** prepara la página en tema claro, sin menú ni botones, con la gráfica, el resumen y la tabla de la serie.

**Exportar todo a CSV** descarga todos los registros: experimento, T_K, V_L, n_mol, P_atm, gas, v_rms_m_s y situacion, además de fracción de helio, presión exterior, temperatura ambiente, apertura de válvula, intercambio térmico y duración. Se usa coma separadora y punto decimal. **Borrar esta serie** pide confirmación y conserva las demás.

Los datos y preferencias se guardan en este navegador (localStorage) y siguen ahí al cerrar la pestaña. Para entregarlos o pasarlos a otro equipo, exporta el CSV; **Importar CSV** vuelve a cargar un archivo exportado sin duplicar registros. Si tienes el sitio abierto en varias pestañas, todas comparten los mismos registros. Si el navegador borra los datos del sitio, se pierden, así que conviene exportar al terminar.

## Exploración libre y retos
En Situaciones, elige **Explorar sin escenario** para editar una variable a la vez. Límites generales: T = 100–600 K, V = 0.1–30 L y n = 0.010–1 mol. Las situaciones usan intervalos propios más acotados.

**Retos rápidos** ofrece nueve objetivos de presión. Solo la variable necesaria queda editable. Ajusta, comprueba y consulta una pista si la necesitas. Repetir un reto completado no aumenta el contador.

## Prácticas para clase
En **Prácticas** (menú superior) están las cuatro actividades de cinco condiciones: Boyle, presión–temperatura, cantidad de gas y Charles. Parten de 25 °C, 10 L y 0.40 mol, cerca de 1 atm. En Charles la presión queda fija en 1 atm y el volumen se ajusta solo. Guardar y continuar prepara el siguiente paso. Actualizar un paso sustituye su dato sin duplicarlo.

## Aprende y autoevaluación
Las minigráficas muestran la forma de cada relación: la hipérbola de Boyle y las rectas por el origen de P–T, P–n y V–T. En Charles, la parte discontinua prolonga la recta hasta 0 K. **Ponte a prueba** tiene seis preguntas; **Comprobar** marca cada respuesta como correcta, incorrecta o sin responder, explica por qué y da el puntaje. **Reiniciar** borra las respuestas. No se guarda nada.

## Tema claro
El botón **◐ Tema claro** de la barra superior cambia a un fondo beige claro con acentos violeta, útil en proyector. La preferencia se guarda en este navegador y aplica a todas las páginas, incluido el recipiente animado.

## Accesibilidad
Tab recorre controles; Enter/Espacio activa botones y las flechas ajustan deslizadores. El émbolo admite flechas izquierda/derecha y Home/End. Las tablas ofrecen los valores de las gráficas en texto.

## Ejecutar localmente
Desde una copia del repositorio:

```sh
python -m http.server 8765 --directory dist
```

Abre http://localhost:8765. Pruebas con Node.js:

```sh
npm test
```

El sitio no usa bibliotecas externas y funciona sin internet; la fuente Lora (SIL OFL 1.1) va incluida.

## Personalizar
El botón abre un panel con tres pestañas. En pantallas de 1100 px o más se abre al lado del recipiente, sin oscurecerlo, para ver el efecto en vivo; en pantallas más pequeñas se abre encima.

- **Entorno:** presión exterior, temperatura ambiente, intercambio térmico, válvula y segundos simulados. Pulsa Simular para avanzar el intervalo. Las tarjetas de montaña, sol y válvula aplican condiciones ilustrativas; Sorpréndeme elige una.
- **Objeto:** capacidad, cantidad de aire del globo, aire por pulsación, pasos de temperatura o émbolo, y proporción molar de helio en aire. Solo aparecen los controles útiles para el objeto. Los ajustes se aplican al momento.
- **Vista:** velocidad, rastro, detalle, flechas, rebotes, brillo y unidades de presión. Cambian la representación sin avanzar tiempo físico.

La válvula solo existe en recipientes rígidos; el globo responde a la presión exterior. Objeto muestra masa, densidad, presión relativa y energía de traslación, y Aprende explica las ecuaciones. En retos y prácticas, Entorno y Objeto se bloquean y Vista sigue disponible. Restablecer recupera las condiciones físicas y conserva las preferencias visuales. Si el entorno lleva la variable de una situación a su borde, el valor se detiene ahí y aparece un aviso.
