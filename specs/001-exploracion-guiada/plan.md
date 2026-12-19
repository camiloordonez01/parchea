# Implementation Plan: Descubrir y elegir un parche en Cartago

**Branch**: `001-exploracion-guiada` | **Date**: 2026-12-19 | **Spec**: [spec.md](spec.md)
**Estado**: diseño completo hasta Fase 1; implementación y validación de producto pendientes.

## Summary

Construir una aplicación web local en español para expresar preferencias, comparar hasta tres experiencias ilustrativas de Cartago, afinar la búsqueda, abrir detalles y cerrar una elección simulada. Cubrir las cinco historias P1 y FR-001–FR-021, incluidos eventos fechados, edades colectivas, presupuesto por persona y autorización adulta específica.

Una SPA React/TypeScript consume un motor determinista independiente de la interfaz. El CSV existente se transforma durante la preparación en datos locales. Un contexto temporal explícito reproduce el 16 de enero de 2027 a las 18:00 de Cartago. La elegibilidad precede a afinidad, diversidad y alternativas.

## Technical Context

**Language/Version**: TypeScript 7.0.x estricto; JavaScript ESM para conversión CSV; Node.js 24 LTS y npm.

**Primary Dependencies**: React/React DOM 19.3.x para composición y estado; Vite 8.4.x y plugin React 6.3.x para desarrollo y paquete estático. CSS nativo y fuentes del sistema. `csv-parse` solo durante preparación para CSV entrecomillado. Versiones exactas y transitivas se fijarán mediante `package-lock.json` al implementar. Justificación y fuentes en [research.md](research.md).

**Storage**: `docs/Catalogo_Demo_Cartago.csv` como fuente única; JSON generado antes de ejecutar/compilar; exploración e historial en memoria. Recargar reinicia; volver del detalle conserva el estado dentro de la sesión.

**Testing**: Vitest 5.x/Node para dominio, catálogo y transiciones; Playwright 1.x/Chromium para integración, teclado, dimensiones y solicitudes externas. Revisión manual de zoom/contraste; ensayo con cinco adultos para SC-001/002/004/005.

**Target Platform**: navegadores modernos de móvil/escritorio; desarrollo con servidor local y demo con preview del paquete estático. Sin instalación nativa ni requisito PWA.

**Project Type**: SPA, un proyecto npm en raíz y navegación por estado sin router.

**Performance Goals**: cálculo local sin esperas artificiales; objetivo técnico orientativo <100 ms con 22 filas en el equipo de demo, pendiente de medir. Rigen los SC de la spec, incluida mediana de elección ≤2 minutos; resultados en 30 segundos siguen siendo hipótesis.

**Constraints**: preparación puede descargar dependencias/Chromium; recorrido posterior local, sin credenciales ni servicios externos. Sin reservas, pagos, contacto ni disponibilidad real. Catálogo y reloj identificados como demo. Desde 320 px, zoom 200 %, controles ≥44×44 CSS px, texto ≥4,5:1, teclado y foco visible.

**Scale/Scope**: Cartago, 22 registros (18 recurrentes generales, tres eventos, una recurrente íntima); grupos hasta 12; hoy más siete días; hasta tres resultados. Cinco historias P1 y cierre simulado, sin perfil persistente.

## Constitution Check

Constitución 1.0.0. Se evaluaron puertas antes de investigación y después del diseño. PASS expresa conformidad del diseño; las pruebas del producto aún no se han ejecutado.

| Puerta | Antes de Fase 0 | Después de Fase 1 y evidencia |
|---|---|---|
| I. Simplicidad y demostración autónoma | PASS: un proyecto local, sin integraciones obligatorias | PASS: CSV/recursos locales, estado en memoria, dependencias justificadas y preparación documentada |
| II. Claridad y accesibilidad | PASS: FR-020 delimita el recorrido | PASS: aplicada `ui-ux-pro-max`; estados, edición, foco y umbrales en contrato UI/quickstart |
| III. Reglas separadas y explícitas | PASS: motor puro y reloj inyectado | PASS: contratos de dominio, datos y salidas explícitos; componentes sin decisiones duplicadas; sin infraestructura de IA |
| IV. Honestidad de datos y resultados | PASS: ilustrativos y desconocidos explícitos | PASS: null/false/0 distintos, filtros conservadores, avisos y ninguna relajación automática |
| V. Pruebas de reglas de riesgo | PASS: cobertura exigida antes de integrar reglas | PASS: matriz de límites/variantes y refinamientos en quickstart; ejecución pendiente |

No se detectaron desviaciones ni necesidad de enmienda. La entrega posterior debe registrar pruebas y limitaciones conforme a la constitución.

## Project Structure

### Documentation (this feature)

```text
specs/001-exploracion-guiada/
├── spec.md
├── source-review.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   ├── recommendation-engine.md
│   └── guided-exploration-ui.md
├── quickstart.md
└── checklists/requirements.md
```

`tasks.md` corresponde a `$speckit-tasks`; no lo genera esta ejecución.

### Source Code (repository root; propuesta todavía no creada)

```text
docs/Catalogo_Demo_Cartago.csv
scripts/build-catalog.mjs
src/
├── main.tsx
├── app/
│   ├── App.tsx
│   └── exploration-reducer.ts
├── domain/
│   ├── model.ts
│   ├── validate-preferences.ts
│   ├── availability.ts
│   ├── eligibility.ts
│   ├── ranking.ts
│   └── recommend.ts
├── catalog/
│   ├── normalize.ts
│   └── generated/catalog.json
├── ui/
│   ├── Entry.tsx
│   ├── Preferences.tsx
│   ├── Results.tsx
│   ├── ExperienceDetail.tsx
│   └── ChoiceConfirmation.tsx
└── styles.css
tests/
├── unit/
├── integration/
├── e2e/                 # incluye harness.html exclusivo de pruebas
└── fixtures/
package.json
package-lock.json
vite.config.ts
vitest.config.ts
playwright.config.ts
tsconfig.json
index.html
```

**Structure Decision**: un frontend dividido por responsabilidad. `domain` no importa React, DOM, archivos, almacenamiento ni proveedores. `catalog/normalize` adapta datos; `app` conserva estado y navega; `ui` presenta salidas y emite acciones. El generador convierte CSV→JSON; la normalización y validación semántica central viven en TypeScript y se verifican con Vitest.

## Phase 0 — Research

Las decisiones técnicas iniciales fueron stack, importación del catálogo, tiempo, orden/diversidad y conservación de estado. Quedaron resueltas en [research.md](research.md), mediante investigación delegada de stack/UX y consulta de documentación oficial. No hay aclaraciones de producto bloqueantes: la spec ya fija convenciones temporales y alcance adulto.

Las versiones observadas son una base compatible; no se ha instalado ni compilado una aplicación. La implementación debe fijarlas y verificar instalación, build y pruebas antes de integrar.

## Phase 1 — Design & Contracts

- [data-model.md](data-model.md): entidades, validaciones, relaciones y transiciones.
- [Motor](contracts/recommendation-engine.md): entradas/salidas, filtros, tiempo, puntuación y alternativas.
- [Interfaz](contracts/guided-exploration-ui.md): estados, acciones, accesibilidad y efectos de edición.
- [quickstart.md](quickstart.md): preparación futura, comandos, escenarios y evidencias.

Los contratos de dominio y UI son adecuados para esta aplicación local; no hay API HTTP pública que requiera OpenAPI. No se introduce infraestructura para una guía generativa futura.

## Complexity Tracking

Sin violaciones. React coordina correcciones/continuidad; Vite empaqueta recursos; `csv-parse` evita un parser artesanal; Vitest verifica reglas de riesgo; Playwright verifica integración. No se añaden base de datos, backend, librería de estado, router ni servicios remotos.

## Validation Status

Esta fase comprueba consistencia documental, referencias, cobertura FR/SC y decisiones resueltas. No existen aún manifiesto npm, código de aplicación ni pruebas ejecutables. Las comprobaciones de aceptación del quickstart siguen pendientes de implementación y ensayo.

