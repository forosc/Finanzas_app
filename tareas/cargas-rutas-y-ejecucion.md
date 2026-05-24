# Tareas — pestaña Cargas: rutas de data-load y ejecución

Documento de trabajo para evolucionar la vista **Cargas** (`/tables`, layout actual `src/layouts/tables/index.js`). Objetivo: gestionar **rutas de carga** (CRUD en modal), **ejecutar la carga** contra una ruta seleccionada y **mostrar el resultado** de los archivos procesados.

**Referencias:** contrato API `.cursor/rules/api-core-endpoints-contract.mdc` 5.2 (`/api/data-load`), diseño MD2 + Axios en `.cursor/rules/material-dashboard-2-design.mdc`, contraste datos vs tema en `.cursor/rules/ui-icons-typography-standard.mdc`.

---

## Alcance funcional (producto)

| Área | Descripción |
|------|-------------|
| **Gestión de rutas** | Botón principal (ej. «Rutas de carga» o «Administrar rutas») que abre un **diálogo modal** (ventana flotante). Dentro: rejilla/tabla con rutas existentes y acciones para **crear** y **editar** (y opcionalmente eliminar si el negocio lo permite). |
| **Ejecutar carga** | Botón dedicado (ej. «Ejecutar carga») que dispara `POST /api/data-load/run` con `{ rutaId }` de la ruta **seleccionada** en pantalla (no solo dentro del modal). Debe pedir confirmación si la operación es pesada. |
| **Resumen de ejecución** | Bloque visible en la página (card o panel bajo la superficie de datos) con la información devuelta por `DataLoadResponse`: éxito global, mensaje, conteos, tabla por archivo (`files[]`) y opcionalmente `byTransaction[]`. |

---

## UX / layout sugerido en la página Cargas

1. **Cabecera** (mantener patrón hero gradient si aplica): título + breve intro desde diseño BD (`clavePagina` `cargas`).
2. **Fila de acciones:**
   - Botón **«Rutas»** / «Administrar rutas» → abre modal.
   - Botón **«Ejecutar carga»** → habilitado solo si hay `rutaId` seleccionado; muestra loading y deshabilita durante la petición.
   - (Opcional) Selector compacto de **ruta activa** si no se quiere elegir solo desde el modal.
3. **Superficie de datos** (contraste invertido tema): rejilla principal puede seguir siendo la tabla transaccional actual **o** priorizar la tabla de última ejecución; definir en implementación según prioridad del usuario.
4. **Panel «Última ejecución» / «Resultado de carga»:** siempre que exista respuesta reciente de `run`, mostrarla; si no, texto vacío amable.

---

## Backend — endpoints a usar

| Operación | Método | Ruta | Notas |
|-----------|--------|------|--------|
| Listar rutas | `GET` | `/api/data-load/rutas` | Lista para grid del modal |
| Detalle | `GET` | `/api/data-load/rutas/{id}` | Edición |
| Crear | `POST` | `/api/data-load/rutas` | `201` + cuerpo |
| Actualizar | `PUT` | `/api/data-load/rutas/{id}` | |
| Eliminar | `DELETE` | `/api/data-load/rutas/{id}` | Solo si producto lo requiere |
| Ejecutar | `POST` | `/api/data-load/run` | Body `{ rutaId: number }` |

**Tipado:** alinear DTO real con Swagger (`http://localhost:5246/swagger`) antes de fijar campos del formulario create/edit.

---

## Lista de tareas (implementación)

### Fase 1 — Servicios y tipos

- [ ] Crear `src/services/dataLoadService.js` (o extender servicio existente) con: `getDataLoadRutas`, `getDataLoadRuta`, `postDataLoadRuta`, `putDataLoadRuta`, `deleteDataLoadRuta`, `postDataLoadRun` — **solo** vía `apiClient`.
- [ ] Definir tipos JSDoc o migrar archivo a `.ts` si el repo adopta TS en servicios.
- [ ] Añadir **mapper(s)** `src/mappers/dataLoadMappers.js`: respuesta cruda → modelo de dominio para la UI (rutas + resultado de `run`).

### Fase 2 — Modal de rutas

- [ ] Componente `DataLoadRutasDialog` (o similar) con `Dialog` MUI + `MDTypography` / `MDButton`.
- [ ] Tabla dentro del modal: columnas según `DataLoadRutaResponse` (id, nombre, rutas de carpeta, flags, etc. según Swagger).
- [ ] Botón «Nueva ruta» → formulario en el mismo modal o sub-diálogo (campos según API).
- [ ] Fila con acción «Editar» → formulario prellenado; guardar con `PUT`.
- [ ] Estados: `loading`, `error` (`MDAlert`), lista vacía con copy en español.
- [ ] Textos vía `useDisenoPagina('cargas')` + nuevos `slotKey` en BD cuando exista CRUD diseño.

### Fase 3 — Página Cargas (integración)

- [ ] En `layouts/tables/index.js` (o renombrar a `layouts/cargas` + actualizar `routes.js`): estado `selectedRutaId` (o objeto ruta).
- [ ] Botón abrir modal de rutas; al cerrar, refrescar lista y opcionalmente mantener selección.
- [ ] Botón «Ejecutar carga»: confirmación → `postDataLoadRun` → guardar última `DataLoadResponse` en estado.
- [ ] Panel de resultados: tabla anidada para `files[]`, chips de éxito/error, timestamp `processedAtUtc`.

### Fase 4 — UX MD2 y reglas

- [ ] Superficie clara/oscura para tablas/formularios según `dataSurfaceSx` + **no** pintar el card entero (ver reglas en `ui-icons-typography-standard.mdc`).
- [ ] Botones en cabeceras gradiente: contraste explícito (no depender de `color="light"` ambiguo).
- [ ] Manejo de errores HTTP con `userFacingHttpMessage`; sin jargon técnico en UI.

### Fase 5 — Opcional / siguiente iteración

- [ ] `POST /api/data-load/reprocess` si el negocio lo necesita en la misma pantalla.
- [ ] Historial de ejecuciones persistido en UI (solo memoria vs endpoint si existe).
- [ ] Tests E2E manuales documentados (ruta crear → ejecutar → ver archivos en respuesta).

---

## Dependencias y riesgos

- **Auth:** si `data-load` exige JWT en el entorno objetivo, el flujo debe enviar token; hoy parte del stack documenta endpoints anónimos en dev — validar en `api_core` antes de asumir.
- **Timeouts:** cargas largas pueden chocar con watchdog; documentar para el usuario y considerar mensaje si la petición corta.
- **DTO:** sin Swagger actualizado, posponer campos del formulario hasta confirmar shape de `DataLoadRutaRequest`/`Response`.

---

## Checklist de cierre

- [ ] Modal rutas: CRUD funcional contra API real.
- [ ] Ejecutar carga con `rutaId` válido y panel de resultado legible en claro/oscuro.
- [ ] Copy y slots diseño alineados (mínimo fallbacks en código hasta cargar BD).
- [ ] Build sin errores y sin `fetch` directo en servicios.

---

*Última actualización: tareas definidas para construcción incremental de la pestaña Cargas.*
