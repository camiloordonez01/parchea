# Contract: recorrido de exploración

**Versión**: 1. Aplicación local en español, sin cuenta. Cubre FR-001–FR-021. El motor es la única autoridad sobre compatibilidad y resultados: [contrato](recommendation-engine.md). Estado y dependencias: [modelo](../data-model.md).

El punto de composición entrega a App el snapshot de catálogo y el contexto temporal como entradas explícitas. Producción usa el catálogo base y reloj de demo declarados. Las pruebas pueden inyectar variantes mediante un harness independiente en `tests/e2e/harness.html`, no incluido en el build de producción; la UI de producto no expone controles de fixtures.

## Estados y acciones

| Estado | Contenido obligatorio | Acciones y efecto |
|---|---|---|
| Entrada | Cartago fija; carácter ilustrativo; «Tengo 18 años o más» sin preseleccionar; reloj de demo visible | continuar exige declaración adulta; no autoriza ramas adultas |
| Preferencias | preguntas agrupadas, progreso textual, etiquetas/ayudas y valores actuales | siguiente valida grupo actual; atrás conserva respuestas; completar valida conjunto |
| Resumen | compañía/tamaño, edades, fecha/franja/hora o Ahora, duración, intención, presupuesto, condiciones y tipo | editar campo conserva compatibles; buscar usa preferencias válidas |
| Resultados | resumen editable; demo visible; 0–3 tarjetas; actualizaciones comprensibles | detalle, elección, ajustes, rechazo, alternativas o nueva búsqueda |
| Detalle | datos completos, motivo de encaje, desconocidos y aviso ilustrativo | volver conserva búsqueda/lote; «Elegir este parche» cierra simulación |
| Elección | experiencia elegida; «Elección de demostración: no se realizó una reserva»; aviso de precios/horarios ilustrativos | volver a resultados o nueva búsqueda; ninguna operación comercial |

Navegación de pantallas por estado de aplicación. El botón «Volver a resultados» debe conservar contexto; no se promete enlace directo, historial persistente ni restauración tras recarga. Nueva búsqueda vuelve a entrada y elimina respuestas/ajustes/feedback/exclusiones.

## Preguntas y dependencias

1. **Compañía**: Solo/a, En pareja, Con amigos, En familia. Tamaño automático 1/2; amigos/familia solicitan entero 2–12. Sin género ni fecha de nacimiento.
2. **Edades**: colectivo menor/mayor inclusivo cuando hay varias personas; edad individual por bandas u omitir en Solo/a. Explicar que el organizador adulto participa. Campos vacíos o invertidos bloquean el paso con ayuda concreta.
3. **Cuándo y cuánto tiempo**: Hoy, Mañana, Elegir día o Ahora; fecha concreta visible. Salvo Ahora, mañana/tarde/noche y hora exacta opcional. Máximo una/dos/tres horas. Calendario acotado a hoy+7 según demo.
4. **Intención**: Desconectarme; Comer algo rico; Divertirme; Descubrir algo; Aprender o crear; Compartir y conversar; Un momento romántico; Un plan picante (18+); No sé todavía. Esta última abre descansar/activarme/probar algo nuevo/variedad, sin texto libre obligatorio.
5. **Rama adulta**, solo al elegir plan picante: Intimidad con mi pareja o Conocer personas y coquetear, sin preselección, más confirmación de todos adultos. Intimidad exige pareja de dos; menores o compañía incompatible revocan la autorización y exigen intención compatible. No inferir desde romance, interacción ni edad. No prometer contacto, encuentros o reciprocidad.
6. **Presupuesto por persona**: Solo gratis; Hasta $20.000; Hasta $40.000; Hasta $70.000; Sin tope definido. Explicar costo grupal repartido y mostrar también total si aplica.
7. **Condiciones**: Sin alcohol; Acceso sin escalones; Bajo techo, multiselección. Sin preferencias adicionales equivale a conjunto vacío y desmarca las anteriores; seleccionar una condición retira esa opción.
8. **Tipo de experiencia**: Todos, Actividades, Eventos. Su cambio conserva el resto y recalcula. Todos corresponde a recurring+event, sin autorizar alcances adultos.

Al editar se corrigen solo dependencias incompatibles. Cambio de compañía puede requerir nuevo tamaño/forma de edad; no inventar edad de acompañantes. Cambio de fecha/franja que invalida hora la marca para corregir o retirar, sin sustituirla silenciosamente. Cada cambio se refleja en resumen antes de buscar.

## Tarjetas, detalle y elección

Tarjeta: nombre, qué se hace/ambiente, lugar ilustrativo, duración, precio por persona y total/base grupal, horario o fecha, inicio/fin propuestos, condiciones relevantes y razones desde motor. Fechas y horarios siempre de Cartago. Máximo tres; uno o dos se presentan sin relleno.

Detalle amplía descripción y restricciones, mantiene precio/base, ubicación ilustrativa, duración, apertura o fecha concreta, propuesta temporal y razón de encaje. Los desconocidos se leen como «Dato no informado»; no usar un check de cumplimiento ni «gratis» para un vacío. Avisos de muestra visibles en resultados/detalle/cierre, sin depender solo de tooltip o modal.

Permitir comparar y elegir desde resultados sin obligar a abrir todos los detalles. La elección solo puede referirse a una opción vigente y elegible del lote mostrado. Si editar criterios la invalida, retirar detalle/elección anterior. No mostrar botones de reservar, pagar, llamar, chat o enlace comercial.

## Afinar sin reiniciar

- **Más tranquilo / Más animado**: energía preferida low/high; mantener compañía, edades, tiempo, presupuesto y condiciones. Preferencia de afinidad, nunca excepción a restricciones.
- **Afinar la experiencia**: Por mi cuenta o Interactuar durante la actividad; también cambiar intención a Un momento romántico. Interacción no habilita coqueteo.
- **Qué no te convenció**: elegir precio, ambiente, tipo de actividad u horario. Guardar motivo y ofrecer edición correspondiente; solo rechazar una categoría concreta la excluye. Retirar rechazo es acción explícita.
- **Algo diferente**: mismo conjunto de criterios, solo opciones no vistas. Si se agotan, informar y ofrecer volver a anteriores o revisar criterios.
- Cualquier edición reinicia vistos para la nueva combinación. Cambiar compañía/edades/fecha/franja/intención/presupuesto/condiciones limpia categorías rechazadas. Cambiar solo energía/interacción conserva rechazos. Ver tabla del modelo para duración/hora/tipo.
- Si el ajuste no cambia los resultados, explicarlo; no simular novedad ni afirmar un ambiente distinto sin datos.

## Errores y ausencia de resultados

| Situación | Mensaje y recuperación |
|---|---|
| Entrada inválida | explicar requisito cerca del campo, conservar válidos; al envío enfocar resumen con enlaces |
| Sin coincidencias | mostrar restricciones y propuestas basadas en motivos; nada se aplica hasta elegir |
| Catálogo vacío / inválido | distinguir problema de datos de restricciones del usuario; nunca inventar oferta |
| Alternativas agotadas | indicar que ya se mostraron las compatibles; recuperar anteriores o editar |
| Datos desconocidos | identificación textual; no afirmar cumplimiento ni disponibilidad real |
| Resultado igual tras afinar | informar que las opciones más afines siguen siendo las mismas |

## Presentación y accesibilidad

Aplicada la skill `ui-ux-pro-max` como apoyo, con adaptación para cuestionario en lugar de sus sugerencias promocionales generales. Fondo claro, texto oscuro, un acento, fuente del sistema y una columna móvil. Sin fuentes/imágenes/iconos remotos ni espera de cálculo artificial.

- Flujo completo a 320 px sin desplazamiento horizontal, incluyendo errores y resumen. Zoom real de navegador 200 %; controles y tarjetas refluyen sin ocultar contenido.
- Controles ≥44×44 CSS px; texto ≥4,5:1; estado acompañado por texto/forma, no solo color. Foco visible y no oculto por elementos persistentes.
- Elementos HTML semánticos, etiquetas persistentes, fieldset/legend en grupos, nombres accesibles y orden de foco consistente. Toda acción se realiza con teclado.
- Navegar de pantalla enfoca encabezado principal; envío inválido enfoca resumen de errores. No mover foco en cada blur. Al recalcular un lote, anunciar conteo/estado mediante región de estado sin apropiarse del foco salvo navegación explícita.
- Cada paso ofrece una acción principal y volver/corregir. No usar placeholder como única etiqueta ni toast como único error.
- Verificar manualmente contraste, zoom y teclado; automatización de roles y tamaños complementa, sin certificar por sí sola comprensión o accesibilidad completa.

## Trazabilidad

Entrada/preguntas→FR-001–010; resultados/motor→FR-011–013; resumen/estados→FR-014/015; ajustes/continuidad→FR-016/017; detalle/cierre→FR-018/019; accesibilidad→FR-020; tipo→FR-021. Los escenarios y las metas SC se validan con [quickstart](../quickstart.md).
