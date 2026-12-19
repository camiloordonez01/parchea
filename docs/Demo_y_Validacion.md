# Parchea: guion y validación de la demo

## Qué demuestra

La persona pasa de una intención abierta a elegir una experiencia en Cartago, mediante preguntas cortas, hasta tres recomendaciones explicadas y refinamiento. El catálogo es ilustrativo: no representa negocios, direcciones, precios, horarios ni cupos verificados.

Este documento es una especificación para construir y ensayar la demo. Los escenarios aún deben comprobarse en la aplicación cuando exista. El CSV permite revisar cobertura de los datos y coherencia de las reglas antes de implementarla.

## Preparación

- Cargar las 22 filas de `Catalogo_Demo_Cartago.csv` y mostrar la etiqueta «Datos de ejemplo»: 18 actividades generales, tres eventos y una experiencia de intimidad con alojamiento.
- Fijar el reloj del escenario al sábado 16 de enero de 2027 a las 18:00, zona `America/Bogota`. La fecha es de simulación y debe ser visible para quien presenta.
- Reiniciar el contexto antes de cada caso; no depender del reloj real para el guion.
- Confirmar que las fotos, si se añaden, se identifiquen como ilustrativas y no se atribuyan a establecimientos reales.
- No conectar teléfonos ni enlaces comerciales al catálogo ficticio.

El CSV distingue ventanas recurrentes por día de semana y eventos con fecha exacta. No afirma apertura real en Cartago ni contempla festivos, reservas o cierres extraordinarios. Las búsquedas sin rango adulto indicado reciben cero puntos por afinidad de edad; eso permite comprobar por separado el resto de las reglas.

## Guion principal: de la indecisión a una elección

Duración de presentación propuesta: tres minutos. Es tiempo de exposición, no un resultado de usabilidad medido.

| Momento | Acción en pantalla | Qué se explica |
| --- | --- | --- |
| 0:00–0:20 | Inicio: Cartago y aviso de demo | «A veces queremos salir pero no sabemos qué hacer» |
| 0:20–1:10 | Confirmar adulto; pareja; rango conjunto 30–40; hoy en la noche; 2 horas; no sé todavía → descansar; máximo $40.000; sin condiciones adicionales | «Una sola pregunta cubre las edades de la pareja y podemos explorar sin hora exacta» |
| 1:10–1:45 | Mostrar tres opciones y sus razones | «No devolvemos un directorio: explicamos por qué encajan» |
| 1:45–2:10 | Pedir «Algo diferente» | «Podemos explorar otras opciones sin alterar el presupuesto ni el horario» |
| 2:10–2:40 | Abrir un detalle de las nuevas opciones y elegir | «La persona puede revisar condiciones antes de decidir» |
| 2:40–3:00 | Mostrar resumen de elección simulada | «Hoy demostramos la decisión; el siguiente paso será validar datos y utilidad con personas reales» |

Con las reglas propuestas, antes del refinamiento los resultados son CT03 (paseo) y CT10 (lectura), por intención principal, y CT01 (café), por intención secundaria. Todos caben en el horario y el tope. No todos los resultados deben cambiar al refinar: la preferencia se refleja en la puntuación, sin forzar incompatibilidades.

Con «Algo diferente», esas tres opciones quedan excluidas y aparecen CT02 y CT12 por afinidad secundaria, seguidas de CT06 como otra opción compatible con las condiciones, sin afinidad con desconectarse. Son terraza, mirador y juegos de mesa; sus explicaciones deben distinguir esa diferencia.

Si se ensaya también «Más animado» desde los resultados originales, CT03 y CT10 conservan mayor afinidad que las opciones animadas sin esa intención; CT01 sigue tercero por el desempate estable. El orden puede permanecer igual: no se promete que exista una alternativa animada que además ayude a desconectarse. La interfaz debe indicar «Las opciones más afines siguen siendo estas; puedes cambiar lo que te provoca para explorar otras».

## Casos para revisar antes de presentar

| Caso | Entradas | Resultado que debe comprobarse |
| --- | --- | --- |
| Pareja indecisa | Sábado 19:00; 120 min; pareja; 2 adultos; descansar; tope 40.000 | CT03, CT10 y CT01; razones distintas y trazables |
| Amigos animados | Sábado 20:00; 120 min; 5 adultos; divertirme; tope 40.000; energía alta | CT07, CT08 y CT09: todos compatibles y con intención principal |
| Familia con menores | Domingo 10:00; 120 min; 4 personas; rango conjunto 6–55; descubrir; tope 20.000; sin alcohol y acceso sin escalones | CT05, CT17 y EV02 por intención principal; CT07–CT09 excluidos por edad |
| Familia con niño pequeño | Domingo 10:00; 60 min; 4 personas; rango conjunto 0–55; descubrir; gratis | CT05 y CT03 cumplen; no incluir CT16, que exige 6 años |
| Persona sola | Sábado 19:00; 60 min; 1 adulto; desconectarme; tope 20.000 | CT03, CT10 y CT01; no ofrecer CT02 que exige al menos dos |
| Sin presupuesto | Sábado 23:00; 60 min; pareja; solo gratis | Ninguna coincidencia; explicar y permitir cambiar fecha/hora o presupuesto |
| Presupuesto desconocido | Cambiar `price_max` de CT01 a desconocido en una copia de prueba; tope 20.000 | CT01 no aparece como coincidencia confirmada |
| Condición desconocida | Cambiar acceso sin escalones de CT05 a desconocido; exigirlo | CT05 no aparece como coincidencia confirmada |
| Límite del horario | CT03 inicia 19:00 y dura 60; luego cambiar a 19:30 | Cumple a las 19:00; no cumple a las 19:30 porque cierra a las 20:00 |
| Cupos desconocidos | Abrir cualquier resultado | La interfaz no afirma cupo ni reserva confirmados |
| Agotamiento | Pedir «Algo diferente» hasta consumir candidatos | Mensaje explícito; volver a anteriores o cambiar criterios |
| Edición | Retroceder de familia a solo | Tamaño pasa a 1; se borra el rango grupal y se ofrece la franja individual; se recalcula el resumen |
| Intención romántica | Pareja; sábado 19:00; 120 min; tope 40.000; elegir «Un momento romántico» desde refinamiento | CT02 y CT12 por intención principal; CT01 como otra opción compatible; el resumen cambia a romántico |
| Preferencia de interacción | Pareja; sábado 19:00; 120 min; tope 40.000; intención sin definir con variedad; pedir «Interactuar durante la actividad» | CT08 recibe el punto de interacción y queda primero; CT01 y CT02 completan; no se promete conocer gente |
| Nueva búsqueda tras refinar | Pedir «Algo diferente» y luego cambiar intención o energía | Se limpian exclusiones; las opciones anteriores vuelven a ser candidatas si cumplen |

Salvo indicación contraria, los casos anteriores usan hora exacta opcional y un rango grupal 18–64; si va solo, omite la franja individual. Ese rango grupal no recibe bonificación por un público objetivo limitado a 18–34.

### Casos añadidos: edad, franjas, eventos y planes picantes

| Caso | Entradas | Resultado que debe comprobarse |
| --- | --- | --- |
| Edad sin estereotipo | 50–64; solo; sábado en la noche; 120 min; divertirme; tope 40.000; solo eventos | EV01 sigue siendo candidato: público orientativo joven no es edad máxima de acceso |
| Edad como afinidad | Amigos; 5 personas; rango conjunto 18–24; sábado en la noche; 120 min; divertirme; tope 40.000 | EV01 recibe +1 por cobertura completa del rango y precede a CT07 y CT08; no se descarta el resto por edad |
| Grupo de edades mixtas | Amigos; rango conjunto 22–60 | Una sola respuesta de rango; no se piden edades individuales. EV01 sigue siendo candidato si cumple lo demás, sin bonificación por cobertura parcial |
| Rango inválido | Grupo de 35 a 22 años | Pedir corregir los dos extremos; conservar el resto de la búsqueda |
| Franja sin hora exacta | Solo; domingo en la mañana; 120 min; descubrir; tope 20.000; solo eventos | EV02 a las 10:00–11:00; no hace falta indicar las 10:00 para descubrirlo |
| Día de semana | Miércoles 20 de enero; en la tarde; aprender; 120 min | CT08 se excluye: solo viernes y sábado. CT04 puede aparecer: lunes, miércoles y viernes |
| Franja incompatible | Sábado en la tarde; solo eventos | EV01 y EV03 no cumplen: empiezan por la noche |
| Evento pasado | Cambiar reloj de demo al sábado 16 a las 21:00; buscar evento EV01 | No recomendarlo: comenzó a las 20:00, aunque aún no haya terminado |
| Evento cancelado | Marcar EV02 como cancelado en una copia de prueba | Excluido aunque coincida en fecha, edad e intención |
| Evento de otro día | Sábado en la mañana; solo eventos | EV02 se excluye: ocurre el domingo |
| Hora exacta opcional | Sábado en la noche; hora exacta 19:00; solo eventos | EV01 no cumple: comienza a las 20:00; sin hora exacta sí puede cumplir la franja |
| Intimidad con alojamiento | Pareja adulta; elección explícita; sábado en la noche; 120 min; intimidad; tope 70.000 por persona | AC01: máximo 120.000 por pareja, equivalente a 60.000 por persona; uso de dos horas, no noche completa |
| Límite de gasto en alojamiento | Igual al anterior con tope 40.000 | AC01 no cumple; no comparar erróneamente el mínimo de 40.000 por persona con el tope |
| Coqueteo elegido | Solo adulto; elección explícita; sábado en la noche; 120 min; conocer personas; tope 40.000 | EV03 a las 21:00–22:30; sin perfiles ni promesa de conocer a alguien |
| Sin elección adulta explícita | Intención romántica, variedad o familiar | AC01 y EV03 no aparecen, aunque tengan etiquetas secundarias afines |
| Cambio a grupo con menores | Buscar intimidad y luego cambiar compañía a familia con menores | Se borra la elección adulta, se solicita otra intención y no se conservan resultados adultos |
| Retroalimentación accionable | «¿Qué no te convenció?» → precio | Abre edición de tope; conserva el anterior hasta que la persona elija otro |

Se revisaron los 22 registros y se ejecutaron 16 consultas de coherencia sobre el CSV para comprobar franjas, fechas, día de semana, afinidad de edad, exclusión de eventos iniciados o cancelados, elección adulta explícita y precio por pareja. Las 16 coincidieron con las expectativas consultadas. Esta comprobación corresponde a los datos y reglas de la propuesta; no ejecuta una aplicación ni valida su usabilidad.

Los IDs y el orden son expectativas del catálogo y la regla descrita. Si cambian datos o pesos, revisar conjuntamente estas expectativas. No son resultados de una prueba de la aplicación.

## Criterios de aceptación del recorrido

1. Se puede completar sin cuenta y con teclado; los botones seleccionados y el foco son distinguibles.
2. Confirmar la mayoría de edad habilita la entrada; si no se confirma, el flujo no continúa en esta versión.
3. Cada pregunta tiene propósito identificable y no pide datos personales que no use.
4. Las respuestas dependientes aparecen cuando corresponden y se eliminan si dejan de aplicar.
5. La búsqueda resuelve día, fecha y franja en una zona horaria; la hora exacta es opcional. Cada resultado muestra su inicio concreto, rechaza intervalos pasados y cabe completo en la franja.
6. El resumen reproduce lo elegido y permite editar sin volver al inicio.
7. Cada coincidencia satisface todas las restricciones conocidas. Nunca se rellena la lista con incompatibilidades.
8. Las explicaciones se sostienen en las etiquetas y condiciones del catálogo; sin porcentajes inventados.
9. Los refinamientos conservan las restricciones; cambiar una restricción requiere acción explícita de la persona.
10. El detalle diferencia precio por persona y total estimado; señala que transporte y extras no están incluidos.
11. Elegir un plan muestra un resumen simulado y nunca comunica una reserva.
12. El modo demo es visible en inicio, resultados, detalle y cierre.
13. Una búsqueda sin resultados ofrece cambios concretos sin culpar a la persona ni inventar opciones.
14. Reiniciar borra contexto y exclusiones; volver desde detalle conserva la búsqueda.
15. «Afinar la experiencia» permite elegir y quitar interacción, o cambiar intención a romántica, sin modificar restricciones. El resumen refleja el cambio.
16. Pareja, amigos y familia responden una única pregunta por el rango colectivo; no se piden edades por persona ni se repite la pregunta de menores. El extremo inferior comprueba restricciones; la cobertura completa del rango permite afinidad. Ni 50 ni 65 años crean una prohibición implícita para fiestas.
17. Cada evento tiene inicio, fin y estado; fechas pasadas, cancelaciones y franja incompatible lo excluyen. Se muestran duración y cupos por confirmar, sin inventar disponibilidad.
18. Intimidad y coqueteo requieren elección explícita y grupo adulto; nunca aparecen por sorpresa. El precio por pareja se normaliza correctamente para el filtro por persona.
19. El filtro Todos/Actividades/Eventos y la retroalimentación por precio, ambiente, tipo y horario conservan el contexto y explican los cambios.

## Validación con personas

Propuesta: una primera ronda de cinco adultos que organicen salidas en Cartago. Incluir búsquedas para sí mismos, pareja, amigos y familia. Es una ronda exploratoria, no una muestra representativa del mercado.

Tarea sin explicar la interfaz: «Quieres hacer algo esta tarde. Encuentra un plan que sí considerarías y cuéntame cómo lo harías».

Registrar con autorización y sin nombres innecesarios:

- Tiempo desde «Encontrar mi parche» hasta primeros resultados y hasta elección, por separado.
- Si completa sin ayuda; dónde duda, retrocede o abandona.
- Si puede explicar por qué una opción encaja y cuánto costaría.
- Relevancia percibida de 1 a 5 y motivo en sus palabras.
- Si entiende que son datos de ejemplo y que elegir no reserva.
- Qué condición importante faltó y qué pregunta le sobró.

Umbrales provisionales para decidir la siguiente iteración: al menos cuatro de cinco completan sin ayuda; todos distinguen elección de reserva; ninguna coincidencia viola una restricción. Buscar una mediana de hasta dos minutos para la elección como hipótesis inicial. Medir también la meta original de 30 segundos hasta resultados, sin presentarla como lograda de antemano.

Si falla comprensión, ajustar textos y dependencias. Si falla relevancia, revisar preguntas y cobertura del catálogo antes de añadir IA. Si falla compatibilidad, corregir datos y reglas antes de ampliar alcance.

## Pitch propuesto

«Parchea ayuda a pasar del “no sé qué hacer” a un plan concreto. En Cartago exploramos para quién buscas, qué día y en qué momento puedes salir y qué te provoca; luego te damos hasta tres actividades o eventos compatibles y te explicamos por qué. Puedes afinar lo que no te convenció y, si buscas una experiencia romántica, íntima o para conocer personas, elegirla expresamente. Esta demo usa datos de ejemplo. Después validaremos su utilidad con personas y datos reales, y una guía con IA podrá hacer la exploración de forma conversacional».
