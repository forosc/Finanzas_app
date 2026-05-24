# Plan — primeras páginas (`app_inventory`)

Documento vivo para priorizar pantallas, rutas y trabajo contra **api_core** (`http://localhost:5246/`). Convenciones: **Material Dashboard 2**, **Axios centralizado** y **estados de red explícitos** (ver `.cursor/rules/material-dashboard-2-design.mdc`).

---

## Alcance actual

- **No** integrar aún flujo real de login (sin `POST /api/login/login` en producción ni guardado de JWT obligatorio).
- **Sí** dejar **Sign In** como **pantalla de prueba**: mismo layout Creative Tim (`CoverLayout` / `BasicLayout`), campos email y contraseña, botón “Entrar” que solo simula estados (`loading` → mensaje de éxito falso o toast) para validar UX, spinners y `MDAlert`.

---

## Orden sugerido de implementación

| # | Página | Ruta propuesta | Objetivo |
|---|--------|----------------|----------|
| 1 | **Inicio / Dashboard** | `/dashboard` (ya existe) | Sustituir datos mock por KPIs reales cuando existan endpoints agregados; mientras tanto enlazar cards a las secciones 2–3. |
| 2 | **Cargas (datos transaccionales)** | `/tables` (ruta actual “Cargas”) | Listar tablas vía `GET /api/cargas` o `GET /api/transactional-data`; tabla paginada con `GET /api/cargas/{tableKey}?page=&pageSize=` (y `cleanFileLoadId` si aplica). Estados: loading / error / vacío. |
| 3 | **Diagnóstico de carga** | `/diagnostico-carga` (nueva) | Consumir `GET /api/load-configuration/diagnostics`; card con snapshot JSON legible o secciones tipadas. |
| 4 | **Distribución / operaciones** (opcional fase 1) | `/operaciones` o sección en dashboard | Botón o flujo hacia `POST /api/distribution/public` y/o `POST /api/data-load/run` con confirmación y progreso largo (watchdog ya excluye parte de data-load en dev). |
| 5 | **Sign In (solo prueba)** | `/authentication/sign-in` (ya existe) | Ajustar copy (“Modo prueba — sin backend”). `onSubmit`: `preventDefault`, `setLoading(true)`, `await` delay 800ms, `setLoading(false)`, mostrar `MDAlert` “Demo: no se envió credencial al servidor”. |

---

## Detalle por página

### 1. Dashboard (`layouts/dashboard`)

- Mantener grid de cards y gráficos del template.
- Acciones rápidas: enlaces a **Cargas**, **Diagnóstico**, (opcional) **Reportes** `GET /api/reports/operations` cuando se priorice.
- No bloquear la app por ausencia de API: placeholders con `MDTypography` secundario.

### 2. Cargas (`layouts/tables` o nuevo `layouts/cargas`)

- Selector o lista de `tableKey` desde el primer `GET`.
- Tabla MUI/MD con paginación server-side alineada a `page` / `pageSize` del API.
- Mappers DTO → filas de tabla (no acoplar keys del JSON crudo a celdas).

### 3. Diagnóstico de carga (nueva ruta)

- Añadir entrada en `src/routes.js` y ruta en `App.jsx` si hace falta ruta explícita.
- Una card principal + botón “Actualizar” que dispara refetch.

### 4. Sign In (prueba visual)

- Archivo base: `src/layouts/authentication/sign-in/index.js`.
- Sin llamada Axios real; opcional variable de entorno `VITE_ENABLE_LOGIN=false` documentada en comentario en el propio layout o en README interno.
- Estados mínimos: `idle` \| `submitting` \| `demoSuccess` \| `demoError` (error solo si se simula fallo).

---

## Infra mínima previa (checklist técnico)

- [x] Crear `src/api/apiClient.js` con `baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5246'`.
- [x] Crear `src/services/cargasService.js` (y `diagnosticoService.js`) usando solo `apiClient`.
- [x] Interceptor de respuesta para 401/403/500 (aunque sin login, 401 puede aparecer en endpoints protegidos: mostrar mensaje claro).
- [x] Variables `.env` / `.env.example`: `VITE_API_BASE_URL=http://localhost:5246`.

---

## Criterios de “hecho” (fase 1)

- Navegación estable entre Dashboard, Cargas y Diagnóstico sin errores de consola.
- Cada pantalla con datos de API muestra **loading**, **error** y **lista vacía** de forma explícita.
- Sign In solo demuestra UX; ningún secreto ni token en `localStorage` hasta activar login de verdad.

---

## Notas

- Las rutas del menú lateral salen de `src/routes.js`; al añadir `/diagnostico-carga`, incluir `type: "collapse"` coherente con el resto.
- Si más adelante se activa login, esta misma carpeta `tareas/` puede ampliarse con `login-flujo.md` y tests manuales.
