# ParticleLab: simulador didáctico de gases ideales

Documento de apoyo para Tópicos Selectos de Química y Ciencias Computacionales.

**Autor(es):** [Completar]  
**Grupo y docente:** [Completar]  
**Fecha de entrega:** [Completar]

## 1. Problema y objetivos (10 puntos)
Las relaciones entre presión, temperatura, volumen y cantidad de sustancia pueden resultar abstractas cuando se estudian únicamente mediante ecuaciones. Este proyecto propone una visualización programada que permita manipular variables y explorar las predicciones de un modelo de gas ideal. No se ha medido que la herramienta mejore el aprendizaje.

**Pregunta:** ¿Cómo representar de manera interactiva las relaciones P–V, P–T y P–n, haciendo explícita la diferencia entre representación visual y cálculo teórico?

**Objetivo general:** desarrollar un simulador web didáctico para explorar PV = nRT.

**Objetivos medibles:**
1. Implementar controles de T, V y n con validación de sus rangos.
2. Ofrecer tres experimentos con dos variables constantes y cinco condiciones sugeridas cada uno.
3. Registrar y exportar 15 predicciones y analizar sus invariantes.
4. Comprobar automáticamente el estado inicial, las proporcionalidades y la validación de entradas.
5. Documentar los límites de la visualización y del modelo de gas ideal.

## 2. Investigación documental (15 puntos)
Fuentes de fundamento, consultadas el 20 de octubre de 2026:

- OpenStax. *Chemistry 2e*, §9.2, “Relating Pressure, Volume, Amount, and Temperature: The Ideal Gas Law”. https://openstax.org/books/chemistry-2e/pages/9-2-relating-pressure-volume-amount-and-temperature-the-ideal-gas-law
- OpenStax. *Chemistry*, §9.5, “The Kinetic-Molecular Theory”. https://openstax.org/books/chemistry/pages/9-5-the-kinetic-molecular-theory

La primera fuente sustenta la ecuación y las relaciones macroscópicas; la segunda relaciona el movimiento de las partículas con la temperatura y la presión. Ambas pertenecen a OpenStax: para ampliar la diversidad de fuentes, agregar una fuente académica independiente y discutir su aportación antes de entregar.

## 3. Fundamentos químicos (20 puntos)
La ecuación utilizada es **P = nRT/V**, con P en atm, n en mol, T en K, V en L y R = 0.082057 L·atm·mol⁻¹·K⁻¹. La temperatura debe ser absoluta; no deben introducirse grados Celsius en esta fórmula.

En el modelo ideal se supone que las partículas tienen volumen propio despreciable, no presentan atracciones y realizan colisiones elásticas. La teoría cinético-molecular relaciona la temperatura absoluta con la energía cinética media de traslación. Por eso la animación utiliza velocidades proporcionales a √T, manteniendo constante la masa ilustrativa.

- Boyle: con n y T constantes, P es inversamente proporcional a V y PV = nRT.
- Presión–temperatura: con n y V constantes, P es proporcional a T y P/T = nR/V.
- Cantidad: con T y V constantes, P es proporcional a n y P/n = RT/V.

La animación solo ilustra movimiento y rebotes en paredes. No integra un modelo molecular completo, no reproduce colisiones entre partículas y no obtiene la presión de sus impactos. La posición, el tamaño y la cantidad de puntos no tienen escala molecular física.

## 4. Metodología computacional y procedimiento (15 puntos)
Se utiliza HTML y CSS para la interfaz, JavaScript modular para cálculo y control, Canvas para animación y SVG para gráficas. El cálculo científico está separado del renderizado. La interfaz tiene Inicio, Simulador, Situaciones, Resultados y Aprende. Las prácticas se abren desde Aprende. Las situaciones representan bomba, balón, botella y globo con sus supuestos indicados. El asistente prepara cinco condiciones y avanza al registrar cada dato. sessionStorage conserva condiciones y mediciones al navegar o recargar dentro de la pestaña. La cantidad de puntos es round(60 + 240 ln(n/0.01)/ln(100)), acotada a 60–300 antes del factor de detalle visual (30–450); es una muestra ilustrativa con escala logarítmica. En la cámara y la bomba el ancho del gas representa V. En el globo el tamaño lineal crece con la raíz cúbica de V. El balón mantiene volumen y la botella permanece rígida. El tiempo visual se limita por fotograma para evitar saltos tras inactividad.

**Procedimiento reproducible:**
1. Abrir la aplicación y comprobar las condiciones iniciales.
2. En la página Experimentos, seleccionar Boyle; mantener T = 300 K y n = 0.020 mol; guardar V = 5, 10, 15, 20 y 25 L.
3. Seleccionar presión–temperatura; mantener V = 10 L y n = 0.020 mol; guardar T = 100, 200, 300, 400 y 500 K.
4. Seleccionar cantidad; mantener T = 300 K y V = 10 L; guardar n = 0.010, 0.020, 0.030, 0.040 y 0.050 mol.
5. Exportar CSV. Conservar capturas de las tres gráficas y las tablas.
6. Calcular PV, P/T y P/n a partir de los registros. Comparar con los valores teóricos siguientes y explicar las tendencias.

## 5. Análisis y aplicación (15 puntos)
### Predicciones de referencia, no mediciones físicas
Estas tablas se derivan algebraicamente del modelo y sirven para revisar cálculos. El estudiante debe adjuntar sus registros exportados y explicar su coincidencia con las referencias; esa coincidencia verifica implementación, no valida el modelo frente a gases reales.

| Boyle: V (L) | P (atm) |
|---|---|
| 5 | 0.0984684 |
| 10 | 0.0492342 |
| 15 | 0.0328228 |
| 20 | 0.0246171 |
| 25 | 0.01969368 |

PV = 0.492342 atm·L.

| Temperatura (K) | P (atm) |
|---|---|
| 100 | 0.0164114 |
| 200 | 0.0328228 |
| 300 | 0.0492342 |
| 400 | 0.0656456 |
| 500 | 0.0820570 |

P/T = 0.000164114 atm/K.

| Cantidad (mol) | P (atm) |
|---|---|
| 0.010 | 0.0246171 |
| 0.020 | 0.0492342 |
| 0.030 | 0.0738513 |
| 0.040 | 0.0984684 |
| 0.050 | 0.1230855 |

P/n = 2.46171 atm/mol.

**Preguntas de discusión:** ¿Por qué la curva P–V no es recta? ¿Por qué usar Celsius distorsionaría P/T? ¿Por qué no es válido atribuir una tendencia a una sola variable cuando otras también cambian? ¿Qué limita extrapolar los resultados a gases reales? ¿Qué distingue una predicción calculada de una medición independiente?

**Relación con Ciencias Computacionales:** modelado matemático, validación de entradas, separación de responsabilidades, visualización de datos, animación con tiempo entre fotogramas y pruebas automatizadas. El número de partículas es acotado y la animación recorre los puntos una vez por fotograma; no resuelve interacciones entre pares.

## 6. Conclusiones y pensamiento crítico (10 puntos)
Completar después de ejecutar los experimentos:

- Se alcanzó el objetivo de [indicar] mediante la evidencia [CSV, gráfica o prueba].
- Al variar [variable], la presión [tendencia], en concordancia con [relación].
- La diferencia entre una visualización y una medición física es [explicar].
- Los límites principales son [discutir gas ideal, representación 2D y ausencia de validación física].
- Una mejora justificable sería [proponer] y requeriría [método de validación].

No afirmar que el programa mejora calificaciones o aprendizaje sin un estudio que lo respalde. No presentar los datos calculados como evidencia experimental independiente.

## 7. Organización y presentación (5 puntos)
Entregar portada con datos completos, este informe adaptado, referencias, CSV de 15 condiciones y tres capturas legibles. Revisar unidades, ortografía, títulos de tablas y ejes. Mantener la distinción entre predicciones de referencia y resultados realmente registrados al usar la herramienta.

## 8. Guion de exposición y defensa (10 puntos)
Duración sugerida: 6–8 minutos.

1. Problema y objetivo (1 minuto).
2. Modelo, unidades y supuestos (1–2 minutos).
3. Demostración: reducir V a la mitad y duplicar T en condiciones controladas (2 minutos).
4. Tres gráficas, invariantes y exportación de resultados (1–2 minutos).
5. Implementación, limitaciones y conclusiones fundamentadas (1 minuto).

Preparar respuestas: ¿De dónde sale la presión mostrada? ¿Por qué no se cuentan impactos? ¿Cada punto equivale a una molécula? ¿Qué ocurre al pausar? ¿Qué evidencia respalda el funcionamiento? ¿Qué haría falta para estudiar un gas real?

## Entregables por completar por el estudiante
Datos de autoría; CSV generado en su sesión; capturas de sus tres experimentos; discusión propia; conclusiones; ampliación de fuentes y ensayo de exposición. Esta herramienta y documento de apoyo no equivalen a una calificación garantizada.

## Extensión: entorno y mezcla
La evolución térmica usa T(t)=Tₐ+(T₀−Tₐ)exp(−kt). Para recipientes rígidos se añade una relajación ilustrativa dn/dt=0.18a(n_eq−n), con n_eq=P_ext V/(RT), apertura a entre 0 y 1 y composición constante. No es una ley de caudal calibrada. Se avanza en subintervalos de hasta 0.1 s y se acotan los estados a los límites de la aplicación. El globo usa V=nRT/P_ext sin intercambio por válvula. Fuente del modelo térmico: OpenStax, Calculus Volume 2, §4.3: https://openstax.org/books/calculus-volume-2/pages/4-3-separable-equations

Una mezcla aire–He de fracción molar x usa masa molar media ponderada y velocidad rms de mezcla √((1−x)v_aire²+xv_He²). La energía mostrada es solo la de traslación (3nRT/2). Las tarjetas ambientales son supuestos ilustrativos, no mediciones. CSV conserva los parámetros del entorno; no se debe atribuir una tendencia a una variable cuando otras cambian. Los controles visuales no afectan la evolución física.
