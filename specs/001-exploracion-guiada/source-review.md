# Revisión de fuentes y decisiones de alcance

Fecha: 2026-12-19. Complementa [spec.md](spec.md); no cambia los documentos originales.

## Fuentes y precedencia

- [Exploración y alcance](../../docs/Exploracion_y_Alcance_MVP.md): recorrido, entradas, reglas y límites; especialmente L25–44, L69–136, L138–229 y el registro de cambios L231–243.
- [Mapa de flujo y roadmap](../../docs/Mapa_de_Flujo_y_Roadmap.md): recorrido L9–51, criterios L57–66, etapas L72–82 y evolución L95–114.
- [Demo y validación](../../docs/Demo_y_Validacion.md): catálogo y reloj L11–15, ejemplos L26–80, criterios L88–106 y validación L110–125.
- [Catálogo de Cartago](../../docs/Catalogo_Demo_Cartago.csv): encabezado L1 y 22 registros L2–23. Son datos ilustrativos, no establecimientos ni oferta verificada.
- [Constitución](../../.specify/memory/constitution.md): principios y restricciones vigentes; L67 distingue referencias de obligaciones y L80 establece precedencia.

Se conservan las decisiones expresas del usuario. La constitución gobierna las restricciones del proyecto. Las propuestas de las referencias se adoptan cuando sostienen el alcance especificado; no se incorporan automáticamente todas las etapas ni todas las decisiones de implementación.

## Contradicciones, cambios históricos y diferencias de precisión

No se identificó una contradicción bloqueante entre las cuatro fuentes actuales sobre las seis decisiones conservadas: rango colectivo, día/franja, hasta tres resultados explicados, retroalimentación, eventos fechados y elección adulta específica. El propio documento de alcance registra diferencias frente a versiones originales; se distinguen de conflictos aún vigentes.

| ID y clasificación | Evidencia | Resolución para esta entrega |
| --- | --- | --- |
| D01 — Cambio histórico de meta | Alcance L242 registra «menos de 30 segundos» como meta original y ahora como hipótesis; Demo L123 exige mediana ≤2 minutos hasta elección y mantiene 30 segundos hasta resultados como hipótesis. | SC-001 usa dos minutos para la elección; se mide el tiempo hasta resultados sin convertir los treinta segundos en una obligación contradictoria. El guion de presentación de tres minutos de Demo L21 mide otra actividad. |
| D02 — Cambio histórico de cierre | Alcance L240 contrapone contacto con negocio y selección simulada; Demo L15 y L98 prohíbe contactos comerciales en la muestra y distingue elección de reserva; Roadmap L96 aplaza contacto real. | FR-018 cierra con elección simulada. No inventar contactos ni convertir el cierre en reserva. No hay conflicto entre los documentos actuales. |
| D03 — Cambio histórico de alcance | Alcance L243 registra eventos y funciones adultas como expansión original. Alcance L39–44 y Roadmap L105/L107 incluyen ahora eventos de muestra y descubrimiento adulto en etapa 1, dejando datos reales y conexión entre perfiles para después. | Incluir los tres eventos y las dos ramas adultas; excluir perfiles, chat y coordinación. Distinguir experiencia ilustrativa de servicio operado con oferta real. |
| D04 — Diferencia de agrupación | Roadmap L14 agrupa «Amigos o familia»; Alcance L71 los presenta como opciones separadas. | Mantener cuatro opciones de compañía y compartir las reglas de tamaño/rango de amigos y familia. Es una simplificación del diagrama, no dos modelos de edad incompatibles. |
| D05 — Ambigüedad temporal | Alcance L94 define franjas con extremo final excluido y L104 exige que la experiencia termine dentro de ellas; las fuentes no explicitan todos los casos de igualdad ni el cómputo inclusivo de siete días. | FR-005/006 y los supuestos fijan inicio antes del extremo final, fin permitido en ese extremo y hoy más siete días. No admitir experiencias que sobrepasen la medianoche seleccionada. Son convenciones explícitas, no evidencia de un conflicto documental. |
| D06 — Diferencia de etiqueta para desconocidos | Alcance L150 usa «Por confirmar» y L194 «Requiere confirmación». Ambos separan esas opciones de coincidencias confirmadas; permitir una lista adicional es opcional. | No incluir candidatos de compatibilidad no comprobada entre las tres recomendaciones. Si el dato desconocido no afecta un filtro exigido, mostrar «Por confirmar». No añadir una segunda lista de recomendaciones en esta entrega. |
| D07 — Ambigüedad sobre persistencia de alternativas | Alcance L154/L160 habla de exclusión temporal; L162 precisa acumulación, vuelta y limpieza por cambios. El roadmap lo resume sin ese detalle. | FR-016/017 conservan exclusiones de experiencias mientras no cambien criterios; permiten volver a verlas y reiniciar. Distinguir experiencias ya vistas de categorías rechazadas. |
| D08 — Tensión de secuencia tecnológica | Roadmap L79/L106 ubica una guía con IA en etapa posterior y L82 permite ensayarla antes. Demo L125 prioriza corregir textos, catálogo y reglas antes de IA. | No convertir una prueba técnica opcional en requisito de la primera experiencia. El plan puede evaluar esa evolución sin ampliar la entrega especificada. |

## Comprobaciones que no revelan contradicción

- El catálogo contiene 19 experiencias recurrentes y tres eventos: las recurrentes son 18 generales y AC01, no 19 generales. Esto coincide con las 22 filas declaradas por Alcance L44 y Demo L11.
- AC01, catálogo L23, cuesta $80.000–$120.000 por pareja y dura 120 minutos. Demo L75 dice expresamente dos horas, no noche completa. Usar su máximo equivale a $60.000 por persona: un tope de $40.000 la excluye y uno de $70.000 puede admitirla. No hay contradicción de precio o duración.
- CT16, catálogo L17, exige seis años. Demo L45 usa un rango 0–55 y la excluye correctamente. El caso 6–55 de Demo L44 es distinto; no se debe atribuirle la exclusión del caso con niño pequeño.
- La confirmación adulta de entrada, Alcance L57 y Demo L89, se refiere al organizador. La confirmación específica de Alcance L118 se refiere a todos los participantes en intimidad o coqueteo. Son controles distintos y compatibles con acompañantes menores en planes generales.
- Las franjas de edad individuales y el rango colectivo no compiten: se aplican a compañías diferentes. La edad orientativa del público tampoco equivale a una restricción de entrada.
- Los identificadores y órdenes del guion de demo son expectativas bajo sus entradas y reglas propuestas. El producto exige compatibilidad y explicaciones; los pesos exactos no se presentan como una necesidad del usuario.

## Decisiones tecnológicas y obligaciones para planificación

Esta sección queda separada de los requisitos de producto. No se selecciona una nueva tecnología ni se implementa la entrega al especificarla.

- La constitución L23–25 exige una demostración autónoma con recursos esenciales locales, sin credenciales ni dependencia de servicios externos después de su preparación documentada. El plan debe concretar cómo cumplirlo.
- La constitución L38–44 exige reglas independientes de la interfaz y de proveedores, entradas/salidas explícitas, determinismo y posibilidad de sustitución futura mediante un contrato o adaptador. No exige incorporar infraestructura generativa ahora.
- La constitución L57–63 exige pruebas automatizadas de reglas y regresiones. L74–76 requiere evidencia del recorrido móvil, teclado, error y ausencia de coincidencias. La checklist de esta especificación revisa requisitos, no acredita que esas pruebas ya hayan pasado.
- El CSV es la fuente de muestra, no una decisión obligatoria de almacenamiento del producto. Sus nombres de campos, los pesos de puntuación de Alcance L200–205, los identificadores y la separación interna de componentes se resolverán o confirmarán en el plan.
- La demo propone `America/Bogota` y un reloj simulado. El requisito de producto es una interpretación temporal única, visible y reproducible; su mecanismo técnico queda para planificación.
- La constitución exige apoyo de `ui-ux-pro-max` durante diseño y revisión de interfaz. Esta entrega de documentación no incluye diseño ni cambios de interfaz.

## Supuestos añadidos y cuestiones diferidas

- Se adopta que el organizador adulto participa en el grupo; no se define un flujo para que un adulto busque únicamente para menores.
- Se elige el primer inicio viable como propuesta cuando no hay hora exacta. Horario posible no equivale a cupo disponible.
- Se propone relevancia ≥4/5 y recuperación autónoma para cuatro de cinco participantes como metas nuevas de validación; se distinguen de los umbrales ya presentes en Demo L123.
- Se difieren pesos, desempate exacto, estructura interna y tecnología. No quedan decisiones críticas de producto sin resolución ni se requiere modificar las fuentes para poder planificar.
