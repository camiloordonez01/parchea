# Research: exploración guiada

**Fecha**: 2026-12-19. Referencias de producto: [spec](spec.md), [revisión de fuentes](source-review.md) y constitución 1.0.0. `docs/` aporta contexto; no obliga a un stack ni amplía alcance.

## R1 — Stack y ejecución local

- **Decision**: React/React DOM 19.3.x, TypeScript 7.0.x, Vite 8.4.x y plugin React 6.3.x; Node 24 LTS y npm. Fijar resoluciones en el lockfile al implementar. La plantilla oficial consultada declara 19.3.1/7.0.2/8.4.3/6.3.1; usar tipos de Node 24 en lugar de los tipos 26 de esa plantilla.
- **Rationale**: componentes y reducer bastan para preferencias, resumen, alternativas, detalle y cierre. Vite prepara recursos locales. CSS nativo, fuentes del sistema y controles HTML evitan dependencias visuales y descargas durante demo.
- **Alternatives considered**: TypeScript sin framework exige coordinar manualmente varios estados; Next.js agrega capacidades de servidor innecesarias; apps nativas duplican distribución; router, Redux y bibliotecas visuales carecen de necesidad actual.
- **Sources**: [plantilla react-ts](https://github.com/vitejs/vite/blob/main/packages/create-vite/template-react-ts/package.json), [Vite](https://vite.dev/guide/), [React desde cero](https://react.dev/learn/build-a-react-app-from-scratch), [ciclo Node](https://nodejs.org/en/about/previous-releases). Consultadas el 2026-12-19. Investigación de stack delegada y contrastada con plantilla oficial; no se instaló software.

## R2 — Catálogo y desconocidos

- **Decision**: CSV existente como fuente única; script con `csv-parse` genera JSON antes de ejecutar/compilar. Normalización semántica central en TypeScript. Los datos inválidos generan diagnósticos, sin valores inventados. El catálogo base debe contener 22 filas válidas y únicas; las variantes se mantienen en pruebas.
- **Rationale**: el CSV tiene comillas, listas `|`, booleanos y vacíos. Un parser mantenido evita errores de delimitación. La dependencia se usa solo en preparación y no se empaqueta para el navegador. No hace falta base de datos.
- **Alternatives considered**: duplicar a mano CSV/JSON permite divergencias; descargar datos en runtime agrega estados de red; un parser propio añade riesgo; base remota rompe autonomía.
- **Sources**: [catálogo](../../docs/Catalogo_Demo_Cartago.csv), [CSV Parse](https://csv.js.org/parse/). El parche concreto del parser se fijará al implementar y comprobar compatibilidad.

## R3 — Tiempo determinista

- **Decision**: inyectar `2027-01-16T18:00:00-05:00`, zona `America/Bogota` y offset de esta entrega −300 minutos. Mostrar reloj de demo. Trabajar con fechas ISO y minutos/instantes con offset explícito, sin depender de la zona del equipo. `Intl.DateTimeFormat` con zona explícita solo para presentación.
- **Rationale**: reproduce los eventos sin depender del día real. La spec fija ocho fechas posibles, franjas semiabiertas y final permitido a medianoche. Un módulo acotado basta para una zona y actividades que no cruzan medianoche. Las pruebas inyectan otros momentos.
- **Alternatives considered**: `Date.now()` dentro del motor impide repetibilidad; fechas sin offset dependen del dispositivo; librería temporal adicional no tiene necesidad suficiente. Ampliar a zonas con cambios de hora requerirá revisar esta decisión.

## R4 — Elegibilidad antes de afinidad

- **Decision**: validar búsqueda, normalizar catálogo y excluir incompatibles antes de puntuar. Presupuesto usa máximo; en precio grupal comparar total máximo con tope×personas, sin redondeo para decidir. Las condiciones seleccionadas exigen `true`. Un dato imprescindible desconocido excluye; uno opcional desconocido se presenta como tal. Alcances adultos requieren rama y confirmación vigentes.
- **Rationale**: afinidad, variedad y refinamientos nunca deben rescatar incompatibles. Razones desde hechos comprobados; sin porcentajes ni disponibilidad real.
- **Alternatives considered**: penalizar restricciones duras mediante puntuación permite resultados incompatibles; completar desconocidos incumple FR-009/010/011/019; romance no autoriza intimidad.

## R5 — Orden y diversidad

- **Decision**: intención principal +100 o secundaria +60, nunca ambas; energía coincidente +20; interacción +10; banda individual declarada y público orientativo coincidentes +5. Preferencia ausente aporta cero. Desempate por ID ascendente. Variedad selecciona primero la mejor opción de categorías distintas hasta tres y luego completa por orden. No mostrar puntuaciones.
- **Rationale**: intención dominante, orden estable y diversidad visible si hay varias categorías elegibles. Público orientativo jamás veta; grupo colectivo o edad omitida no aportan puntos por público. Razones de afinidad se distinguen de compatibilidad; sin afinidad se utiliza la frase neutral de FR-013.
- **Alternatives considered**: azar impide repetir; precio como criterio principal cambia la intención del producto; modelos o vectores agregan dependencias sin necesidad. Los IDs de la demo no son un orden obligatorio.

## R6 — Estado y edición

- **Decision**: reducer en memoria con respuestas, ajustes, motivos, categorías rechazadas, IDs vistos y resultados. Cada combinación normalizada de criterios tiene sus alternativas; editar criterios reinicia vistos. Rechazo de categoría se mantiene al ajustar energía/interacción y se limpia ante los cambios principales de FR-016. Volver del detalle restaura; nueva búsqueda o recarga reinician la exploración.
- **Rationale**: continuidad sin perfil persistente. Permite explicar agotamiento y cambios que conservan el orden. Invalidar dependencias evita permisos adultos obsoletos y horas inválidas.
- **Alternatives considered**: persistencia agrega recuperación/privacidad fuera del alcance; omitir historial repite alternativas; reiniciar todos los campos al editar pierde respuestas válidas.

## R7 — UI y accesibilidad

- **Decision**: aplicada `ui-ux-pro-max` mediante investigación delegada, búsquedas `--design-system` y búsquedas específicas de accesibilidad. Una columna, acción principal por paso, progreso textual, resumen editable, etiquetas, fieldsets y errores junto al campo. Al envío inválido, enfocar resumen de errores enlazado a campos; anunciar resultados con región de estado.
- **Rationale**: prioriza decisiones/correcciones en 320 px. Los resultados generales de la skill (hero/vibrant y storytelling/aurora) fueron promocionales, sin coincidencia verificada para cuestionario. Se adopta una adaptación austera respaldada por búsquedas de foco/errores y requisitos constitucionales.
- **Alternatives considered**: hero grande, efectos de scroll, animaciones y recursos remotos compiten con el flujo. Un kit de componentes no es necesario.
- **Validation**: contrato UI/quickstart: 320 px, zoom 200 %, teclado, controles ≥44×44 CSS px, texto ≥4,5:1 y mensajes sin depender de color. Es diseño, no auditoría de una UI existente.

## R8 — Pruebas y evidencia

- **Decision**: Vitest 5.x para reglas, normalización y reducer; Playwright 1.x/Chromium para integración. Casos válidos, límites, inválidos, desconocidos, catálogo vacío y agotamiento. Registrar ensayo de cinco adultos y revisiones manuales en validación posterior.
- **Rationale**: Vitest funciona sin DOM ni servicios; Playwright comprueba navegación, conservación y ausencia de red externa. Zoom, contraste y comprensión requieren además observación manual.
- **Alternatives considered**: pruebas solo UI no aíslan errores de dominio; snapshots no prueban elegibilidad; cobertura porcentual no sustituye casos concretos.
- **Sources**: [Vitest](https://vitest.dev/guide/) exige Vite ≥6.4 y Node ≥22.12; [Playwright](https://playwright.dev/docs/intro) documenta preparación de navegador. Node 24 cubre estos mínimos. Consultadas el 2026-12-19.

## Resultado

Decisiones necesarias para Fase 1 resueltas. Instalación exacta, rendimiento, pruebas y ensayo con participantes son trabajo posterior de implementación/validación. No hay aclaraciones de producto bloqueantes ni se incorpora infraestructura generativa.
