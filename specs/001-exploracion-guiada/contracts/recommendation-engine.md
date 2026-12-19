# Contract: motor local de recomendaciones

**Versión**: 1. **Superficie**: funciones TypeScript puras; no HTTP, E/S, React, DOM, almacenamiento ni proveedores externos. Modelos: [data-model](../data-model.md). Alcance: FR-002–FR-017 y FR-021.

## Operaciones

| Operación | Entrada | Salida / garantía |
|---|---|---|
| normalizeCatalog | datos CSV ya parseados como desconocidos + metadatos | CatalogSnapshot y diagnósticos; sin completar datos faltantes |
| validatePreferences | borrador + TemporalContext | preferencias normalizadas o errores por campo; nunca búsqueda parcial aceptada |
| evaluateEligibility | Experience + preferencias válidas + contexto | elegible con intervalo propuesto y costo, o motivos de exclusión con campos implicados |
| recommend | snapshot + preferencias + contexto + exclusiones + vistos | SearchOutcome, máximo tres recomendaciones distintas |

Los mismos argumentos producen el mismo resultado completo, incluidos orden, inicio propuesto y razones. El tiempo es argumento obligatorio. Errores de usuario/datos se representan como valores; no abortan la aplicación. Defectos de programación pueden fallar durante pruebas y deben corregirse.

## Entrada de búsqueda

Usar SearchPreferences y TemporalContext del modelo. Exigir confirmación adulta de entrada, compañía/tamaño/edad coherentes, fecha/franja u Ahora, duración, intención resuelta, presupuesto, condiciones y filtro de tipo. Energía/interacción pueden ser null. `No sé todavía` necesita elección posterior: descansar→desconectarme; activarme→divertirme con energía alta; probar algo nuevo→descubrir; variedad→variety. Estas elecciones se muestran en resumen y se pueden corregir.

`Un plan picante (18+)` necesita rama intimidad o coqueteo y confirmación específica. No es por sí sola una intención ejecutable. Todo campo no aplicable se elimina al normalizar, conservando en el borrador únicamente lo que deba corregirse. Nunca asumir respuesta a una elección requerida.

Validar antes de consultar: enteros de tamaño/edad, extremos completos/coherentes, organizador adulto participante, fecha hoy…hoy+7, hora dentro de franja y no pasada para hoy, duración 60/120/180 y combinaciones adultas válidas. Devolver códigos estables y mensajes vinculados a campos. Con error no devolver recomendaciones.

## Elegibilidad: todos los criterios son conjuntivos

1. Fila válida y de Cartago, modo illustrative y estado active. Tipo compatible con all/recurring/event. Catálogo vacío es distinto de cero coincidencias.
2. Compañía admitida y tamaño dentro de límites conocidos. Edad mínima conocida y cubierta por extremo inferior del rango colectivo o mínimo individual conocido (18 al omitir; 65 para 65+). Público orientativo no interviene en elegibilidad.
3. Alcance general siempre disponible con el resto de filtros. Alcance intimidad solo con rama intimidad, pareja de dos, adultos y confirmación vigente; alcance coqueteo solo con esa rama, adultos y compañía admitida. Una rama no habilita la otra. Opciones generales pueden acompañar una búsqueda adulta; se ordenan por afinidad real. Romance, variedad e interacción jamás habilitan alcances adultos.
4. Duración conocida y ≤máximo elegido; intervalo temporal viable conforme a la sección siguiente.
5. Presupuesto: free exige máximo conocido=0; cap exige máximo conocido compatible; unlimited admite máximo desconocido, siempre explicado. Si base de cobro o moneda no permiten calcular costo de un límite, excluir bajo ese límite. Nunca interpretar precio desconocido como gratis.
6. Cada condición seleccionada debe tener valor true: sin alcohol corresponde a la actividad, acceso sin escalones y bajo techo. False/null excluyen si se requiere esa condición; no seleccionada no veta.
7. Categoría no incluida en exclusiones expresas. Los IDs vistos se aplican después de identificar elegibles para distinguir agotamiento de ausencia de coincidencias.

Registrar todos los motivos relevantes sin datos personales adicionales. Ordenar, diversificar, explicar y refinar nunca cambia estos criterios.

### Costo

Para precio por persona, comparar `priceMax <= cap`. Para precio por grupo, comparar `priceMax <= cap * groupSize`; solo dividir para presentar. No redondear antes de decidir. Mostrar mínimo/máximo por persona y total grupal si constan; desconocidos parciales mantienen su estado.

Ejemplo normativo: AC01 para dos tiene máximo total 120.000 y máximo individual 60.000. Tope 40.000 excluye; 70.000 permite evaluar demás filtros. Gratis exige máximo cero confirmado. Nunca basta que el mínimo sea cero.

## Disponibilidad y propuesta temporal

Todas las operaciones usan Cartago y el mismo contexto capturado. No leer reloj ni zona del equipo dentro del dominio.

- Fecha: día local seleccionado entre día de referencia y +7 inclusive. En demo son 2027-01-16…2027-01-23.
- Franjas: mañana [06:00,12:00), tarde [12:00,18:00), noche [18:00,24:00). Inicio estrictamente anterior al extremo final; final puede coincidir con él. 18:00 pertenece solo a noche.
- Sin hora exacta: buscar primer inicio viable de cada recurrente dentro de la franja y apertura. Para hoy, además inicio≥instante de referencia. Fin=inicio+duración, fin≤cierre y fin≤final de franja. Duración≤máximo disponible. Si no cabe desde el primer inicio viable, no cabe en esa ventana.
- Con hora exacta: comienzo propuesto debe ser ese instante y cumplir apertura, referencia, franja y duración completa. No desplazar automáticamente la hora para hacerlo encajar.
- Ahora: fecha e inicio son exactamente el instante del contexto, conservando segundos. No usar toda la franja ni retroceder el reloj; el límite de disponibilidad es la medianoche siguiente y el máximo elegido.
- Recurrentes: exigir día ISO admitido, apertura/cierre conocidos y coherentes. No trasladar una actividad a otro día para hacerla elegible.
- Eventos: exigir inicio/fin con offset y coherentes, fecha local seleccionada, estado active e inicio≥referencia. Deben caber completos en franja y duración elegidas. Con hora exacta o Ahora, su inicio tiene que coincidir con ese instante. Sin hora exacta, su inicio fijo actúa como propuesta.
- Nunca admitir una experiencia cuyo final supere la medianoche de la fecha seleccionada. Final exactamente a medianoche sí es válido. Eventos cancelados, ya iniciados, vencidos u otra fecha quedan excluidos antes de ordenar.

Pruebas de frontera: recurrente 60 minutos/cierre 20:00 permite 19:00 y rechaza 19:30; EV01 20:00–21:30 puede aparecer en hoy/noche/120 minutos sin hora exacta, pero no para inicio exacto 19:00. No usar su fecha como calendario semanal.

## Afinidad y selección

Después de elegibilidad, calcular score interno:

| Coincidencia comprobada | Puntos |
|---|---:|
| intención principal | 100 |
| intención secundaria, si no coincide principal | 60 |
| energía seleccionada | 20 |
| interacción seleccionada independent/activity | 10 |
| banda individual declarada presente en público orientativo | 5 |

No indicado, edades colectivas, variedad sin intención concreta y campos desconocidos aportan cero en el criterio correspondiente. Banda de UI se mapea al código equivalente del catálogo (por ejemplo 18–24→18_24); la edad nunca permite inferir intención. Orden por score descendente e ID ascendente usando comparación estable de IDs, sin locale dependiente del dispositivo.

En búsqueda normal elegir primeros tres elegibles no vistos. En variety recorrer ese orden y elegir primero una opción por categoría distinta hasta tres; si faltan, completar por orden con restantes. No descartar toda una categoría solo porque ya fue representada en un lote previo: vistos se aplica a experiencias concretas. Nunca superar tres ni rellenar con incompatibles. Misma entrada implica misma diversidad.

## Razones y presentación de datos

Cada Recommendation contiene ID, inicio/fin propuestos, costo por persona/total, hechos de encaje y campos desconocidos. La UI une únicamente con Experience del mismo snapshot; no reconstruye elegibilidad.

Generar hasta dos razones verificables cuando existan dos: primero afinidad real, luego compatibilidad concreta útil. Cada razón referencia un código y hechos comprobados, como intención declarada, duración que cabe, máximo dentro del tope o condición true. Si no consta afinidad, identificarlo como «Otra opción compatible con tus condiciones» y acompañar hechos de compatibilidad disponibles; no inventar interés ni porcentajes. No afirmar cupo, apertura real, contacto o reciprocidad social.

## Estados de salida y recuperación

| Estado | Condición | Contenido y recuperación |
|---|---|---|
| invalid-input | preferencias inválidas | errores por campo, sin candidatos; conservar borrador válido |
| empty-catalog | no hay filas en snapshot | mensaje de catálogo vacío; no culpar al usuario ni inventar oferta |
| no-matches | cero elegibles con restricciones vigentes | restricciones y motivos; sugerir cambios realizables sin aplicarlos |
| results | uno o más no vistos | entre una y tres recomendaciones; indicador de alternativas disponibles |
| exhausted | existen elegibles pero todos fueron vistos | explicar agotamiento; revisar criterios o volver explícitamente a opciones anteriores |

Un snapshot con filas descartadas y cero utilizables añade diagnóstico de datos, distinguible del catálogo realmente vacío. La demo base con diagnósticos no supera su comprobación de integridad.

Al ajustar energía/interacción, recalcular desde todos los elegibles de la nueva combinación. Si el lote ordenado es el mismo, devolver indicador unchanged y mensaje honesto. Si «Algo diferente» no tiene nuevos candidatos, conservar el lote visible como opciones anteriores, sin llamarlo nuevo. Nunca relajar presupuesto, edad, horario, condiciones o alcance adulto para resolver ausencia de oferta.

Sugerencias basadas en motivos: límite de presupuesto→revisarlo; fecha/franja/tipo sin oferta→elegir otra disponibilidad o tipo; categoría rechazada→retirar rechazo. No prometer que un cambio producirá resultados. Solo una acción explícita aplica el cambio y recalcula.

## Invariantes comprobables

- Cero resultados inelegibles; cero IDs duplicados; máximo tres.
- Misma entrada, contexto y snapshot: salida idéntica.
- Todo refinamiento y petición de alternativas vuelve a comprobar restricciones.
- Desconocido jamás prueba gratuidad, acceso, edad o disponibilidad.
- Razones respaldadas por datos; alcance adulto nunca inferido.
- Pruebas y UI consumen el mismo contrato; no hay segundo motor en componentes.
