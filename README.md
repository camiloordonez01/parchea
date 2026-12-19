# Parchea

Exploración guiada de experiencias ilustrativas en Cartago. SPA local con React,
TypeScript estricto, Vite, CSS nativo y fuentes del sistema; sin servicios externos,
cuentas ni credenciales para la demo.

## Estado de esta entrega

La aplicación y el catálogo local están implementados; la fase transversal T054–T059
añadió pruebas E2E de accesibilidad y demo local, revisión UI y el registro de
validación en [`specs/001-exploracion-guiada/validation.md`](specs/001-exploracion-guiada/validation.md).
La revisión manual completa y el ensayo con cinco participantes siguen pendientes.

El asistente opcional de la etapa local también está implementado. Desde
«Ayúdame a elegir», confirmar el acceso nativo, usar las elecciones de la guía
o respuestas predefinidas como «pareja», «comer», «mañana» y «noche», y pulsar
«Revisar propuesta» → «Mostrar resultados». Las tarjetas y el detalle aparecen
en la pantalla principal. Se puede corregir, cancelar o continuar en el formulario;
el borrador solo modifica la búsqueda al confirmar. También permite ajustar
una exploración existente.

La etiqueta «Guía local · Respuestas predefinidas. Sin envío externo.» describe
su alcance: reconoce un conjunto acotado de respuestas, deriva el resto a controles
y no interpreta texto libre de forma general. Admite hasta 1.000 caracteres por
mensaje y 20 envíos por conversación; reiniciar o recargar descarta la conversación.
La demo usa el reloj fijo **2027-01-16 18:00, America/Bogota**; «mañana» corresponde
al 17 de enero. El catálogo es ilustrativo, sin disponibilidad ni reservas reales.

T021, T029 y T030 cierran la preparación y comprobación local documentada en la
[validación del asistente](specs/002-asistente-conversacional/validation.md).
Siguen pendientes la revisión manual de zoom/lector de pantalla (T020), el piloto
con ocho personas (T022) y toda la etapa conectada (T023–T028). Gemini es el
proveedor previsto por el usuario para esa etapa futura; todavía faltan evaluación
del modelo, revisión de datos, hosting y presupuesto. No hay endpoint ni claves
que configurar para la entrega local. El corpus sintético no acredita precisión de IA.

Para recorrer la demo o repetir sus comprobaciones, seguir el
[quickstart del asistente](specs/002-asistente-conversacional/quickstart.md).

## Preparación

Desde la raíz del repositorio, con PowerShell:

```powershell
node --version
npm --version
npm ci
npx playwright install chromium
```

Usar Node 24 LTS (`.nvmrc`: 24.18.1) y npm 11 (`packageManager`: 11.16.0).
Si se utiliza nvm, activar esa versión antes de instalar. El lockfile fija las
resoluciones; `npm ci` las reproduce sin actualizar dependencias.

Versiones directas: React/React DOM 19.3.1, TypeScript 7.0.2, Vite 8.4.3,
plugin React 6.3.1, Vitest 5.1.2 y Playwright 1.66.1. `csv-parse` 7.0.3 se
utilizará durante la preparación, no en el navegador. Tipos de Node de la rama 24.

La preparación descarga paquetes npm y Chromium/Chrome Headless Shell al equipo.
Las actualizaciones de estas dependencias también requieren preparación con red.
El recorrido posterior debe usar solo recursos locales servidos por HTTP:
sin fuentes, imágenes, analítica ni datos remotos. No se requiere instalación PWA.

## Comandos

| Comando | Propósito |
|---|---|
| `npm run catalog:build` | Convertir el CSV fuente en JSON local y validar sus 22 registros. |
| `npm run predev` | Generar catálogo antes de desarrollo; npm lo ejecuta automáticamente. |
| `npm run dev` | Vite en `http://127.0.0.1:5173`. |
| `npm run pretest` | Generar catálogo antes de Vitest; npm lo ejecuta automáticamente. |
| `npm test` | `vitest run` en Node para `tests/unit/` y `tests/integration/`. |
| `npm run typecheck` | Comprobar TypeScript sin emitir archivos. |
| `npm run prebuild` | Generar catálogo antes del build; npm lo ejecuta automáticamente. |
| `npm run build` | Comprobar TypeScript y crear el paquete estático en `dist/`. |
| `npm run test:e2e` | Ejecutar Playwright con el proyecto `chromium`. |
| `npm run preview` | Servir el paquete existente en `http://127.0.0.1:4173`. |

Comprobaciones principales:

```powershell
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run preview
```

Los resultados, versiones, cobertura y pendientes están en `validation.md`.

## Catálogo y validación posterior

Fuente única: `docs/Catalogo_Demo_Cartago.csv`. El generador produce
`src/catalog/generated/catalog.json` con versión y procedencia antes de
desarrollo, pruebas y compilación; falla ante estructura CSV inválida.
El JSON generado no es una segunda fuente editable. No se modifica el CSV base
para simular errores: las variantes pertenecen a `tests/fixtures/`.

Para repetir la validación completa:

```powershell
npm run catalog:build
npm test
npm run build
npm run test:e2e
npm run preview -- --host 127.0.0.1 --port 4173
```

Vitest descubre archivos `*.test.ts` de unidad e integración, usa Node y excluye
`tests/e2e/`. Las reglas se ejecutan independientes de React y del DOM.

Playwright descubre `tests/e2e/**/*.spec.ts`, crea contextos de navegador
aislados y usa Chromium, un worker y ningún reintento. Inicia y cierra dos
servidores propios; los puertos deben estar libres, sin reutilizar procesos:

- `127.0.0.1:4173`: build seguido de preview; `baseURL` predeterminada para
  comprobar el recorrido sobre producción.
- `127.0.0.1:4174`: Vite de desarrollo, reservado para
  `tests/e2e/harness.html` y fixtures controladas. Las pruebas podrán construir
  esa URL con `testInfo.config.metadata.harnessBaseURL`.

Los casos de fixtures inyectan variantes enumeradas mediante ese
harness independiente. No hay controles de prueba en la UI de producto.
El único HTML de entrada del build es `index.html`; el harness no se añade
como entrada de producción. Los escenarios locales comprueban el recorrido
con solicitudes externas bloqueadas, incluyendo la guía y el formulario.

Ver el [quickstart de la funcionalidad](specs/001-exploracion-guiada/quickstart.md)
para los escenarios, accesibilidad y evidencias de validación requeridos.

## Estructura

- `src/main.tsx`, `src/styles.css`: entrada React y estilos locales mínimos.
- `vite.config.ts`, `tsconfig.json`: desarrollo y compilación estricta.
- `vitest.config.ts`, `playwright.config.ts`: configuración de pruebas.
- `specs/001-exploracion-guiada/`: especificación, diseño y tareas.
- `.specify/memory/constitution.md`: principios del proyecto.
- `docs/`: fuentes y referencias existentes, preservadas.

Los directorios funcionales `src/app/`, `src/domain/`, `src/catalog/`, `src/ui/`,
`scripts/` y `tests/` se completarán en sus tareas posteriores.
