# Gestor de Tareas — Frontend

Aplicación web construida con **Angular 16** para gestionar tareas de forma intuitiva. Se conecta al backend REST (`gestor-tareas-backend`) a través de `HttpClient` y ofrece una interfaz visual atractiva con **Tailwind CSS** y **CSS3** puro con metodología **BEM**.

---

## Índice

1. [Requisitos previos](#requisitos-previos)
2. [Instalación](#instalación)
3. [Arrancar la aplicación](#arrancar-la-aplicación)
4. [Configuración del entorno](#configuración-del-entorno)
5. [Estructura de carpetas](#estructura-de-carpetas)
6. [Funcionalidades](#funcionalidades)
7. [Arquitectura y decisiones técnicas](#arquitectura-y-decisiones-técnicas)
8. [Guía de estilos](#guía-de-estilos)
9. [API consumida](#api-consumida)
10. [Tests unitarios](#tests-unitarios)

---

## Requisitos previos

| Herramienta | Versión mínima |
|-------------|----------------|
| Node.js     | 16.x o superior |
| npm         | 8.x o superior  |
| Backend     | `gestor-tareas-backend` corriendo en `http://localhost:3000` |

---

## Instalación

```bash
# Desde la carpeta del proyecto frontend
npm install
```

Esto instala Angular 16, Tailwind CSS 3, y todas las dependencias de desarrollo necesarias.

---

## Arrancar la aplicación

```bash
# Servidor de desarrollo (http://localhost:4200)
npm start
```

> Asegúrate de que el backend también esté activo antes de abrir la app. Puedes iniciarlo con `npm start` desde `gestor-tareas-backend`.

Para generar un build de producción optimizado:

```bash
npm run build
```

Los archivos compilados quedan en `dist/gestor-tareas-frontend/`.

---

## Configuración del entorno

La URL base del backend se define en los archivos de entorno de Angular:

```
src/environments/
├── environment.ts        # Desarrollo
└── environment.prod.ts   # Producción
```

**`environment.ts` (desarrollo):**

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api'
};
```

**`environment.prod.ts` (producción):**

```ts
export const environment = {
  production: true,
  apiUrl: 'https://tu-dominio.com/api'
};
```

Si el backend corre en un puerto o host diferente, edita `apiUrl` en el archivo correspondiente. El `TaskService` inyecta esta URL automáticamente, por lo que no es necesario modificar ningún otro archivo.

---

## Estructura de carpetas

```
src/
├── app/
│   ├── app.component.ts          # Componente raíz (solo contiene <router-outlet>)
│   ├── app.module.ts             # Módulo raíz
│   ├── app-routing.module.ts     # Rutas principales con lazy loading
│   │
│   ├── core/                     # Lógica de negocio y servicios (singleton)
│   │   ├── models/
│   │   │   └── task.model.ts     # Interfaces TypeScript y constantes de estado
│   │   ├── services/
│   │   │   └── task.service.ts   # Servicio HTTP para el CRUD de tareas
│   │   └── core.module.ts
│   │
│   ├── shared/                   # Componentes reutilizables (dumb components)
│   │   ├── components/
│   │   │   ├── status-badge/     # Etiqueta visual del estado de la tarea
│   │   │   ├── confirm-modal/    # Modal de confirmación genérico
│   │   │   └── toast-notification/ # Notificación emergente tipo toast
│   │   └── shared.module.ts
│   │
│   └── features/
│       └── tasks/                # Módulo de tareas (cargado con lazy loading)
│           ├── components/
│           │   ├── task-card/    # Tarjeta individual de tarea (dumb)
│           │   └── task-form/    # Formulario reactivo crear/editar (dumb)
│           ├── pages/
│           │   ├── task-list-page/   # Página principal — listado (smart)
│           │   └── task-detail-page/ # Página de detalle de tarea (smart)
│           ├── tasks.module.ts
│           └── tasks-routing.module.ts
│
├── environments/
│   ├── environment.ts            # Config desarrollo (apiUrl)
│   └── environment.prod.ts       # Config producción
│
├── styles.css                    # Estilos globales (Tailwind + variables CSS + animaciones)
└── index.html
```

---

## Funcionalidades

### Listado de tareas (`/`)
- Carga automática de todas las tareas al iniciar la página.
- Panel de estadísticas con contadores por estado (Pendientes, En progreso, Completadas, Total).
- Cada tarea se muestra en una **tarjeta** con:
  - Título y descripción (truncada a 3 líneas).
  - Badge de estado con color diferenciado.
  - Fecha de creación.
  - **Tres iconos de acción**: Ver detalle, Editar, Eliminar.
  - Botón para **avanzar el estado** de forma rápida (`Pendiente → En progreso → Completada`).
- Estado de carga con spinner.
- Mensaje claro si no hay tareas.
- Manejo de errores de red con opción de reintentar.

### Crear tarea
- Botón **"Crear tarea"** en el encabezado.
- Abre un modal con un **formulario reactivo** que incluye:
  - Título (obligatorio, máx. 100 caracteres).
  - Descripción (opcional, máx. 500 caracteres, contador en tiempo real).
  - Estado (selector: Pendiente / En progreso / Completada).
- Validaciones en tiempo real con mensajes de error descriptivos.
- Spinner de carga mientras se envía la petición.

### Editar tarea
- Disponible desde la **tarjeta** en el listado o desde la **página de detalle**.
- Reutiliza el mismo componente `task-form`, precargando los datos existentes.

### Eliminar tarea
- Disponible desde la tarjeta o desde la página de detalle.
- Abre un **modal de confirmación** para evitar eliminaciones accidentales.
- Muestra el nombre de la tarea en el mensaje de confirmación.

### Cambiar estado
- Botón rápido en la tarjeta para avanzar al siguiente estado.
- También disponible en la página de detalle.
- Secuencia: `Pendiente → En progreso → Completada`.

### Detalle de tarea (`/:id`)
- Página dedicada con toda la información de la tarea.
- Muestra título, descripción completa, estado, fecha de creación y última actualización.
- Acciones de editar, avanzar estado y eliminar directamente desde aquí.

### Notificaciones
- **Toast notifications** aparecen en la esquina inferior derecha tras cada acción (crear, editar, eliminar, cambiar estado).
- Se diferencian visualmente por tipo: éxito (verde), error (rojo), información (azul), advertencia (amarillo).
- Se cierran automáticamente a los 4 segundos o manualmente con el botón X.

### Manejo de errores HTTP
| Código | Mensaje mostrado al usuario |
|--------|-----------------------------|
| 0      | No se pudo conectar con el servidor |
| 400    | Los datos enviados no son válidos |
| 404    | El recurso solicitado no fue encontrado |
| 408    | La solicitud tardó demasiado |
| 500    | Error interno del servidor |
| Otros  | Mensaje del servidor o mensaje genérico |

---

## Arquitectura y decisiones técnicas

### Smart / Dumb components
- **Smart (páginas)**: `TaskListPageComponent`, `TaskDetailPageComponent`. Gestionan el estado, llaman al servicio y pasan datos a los hijos.
- **Dumb (componentes)**: `TaskCardComponent`, `TaskFormComponent`, `StatusBadgeComponent`, `ConfirmModalComponent`, `ToastNotificationComponent`. Solo reciben `@Input()` y emiten `@Output()`. No conocen el servicio.

### Lazy loading
El módulo de tareas (`TasksModule`) se carga bajo demanda gracias a `loadChildren` en `app-routing.module.ts`. El bundle inicial de la app es mínimo y el módulo de tareas solo se descarga cuando el usuario navega a `/`.

### Observables y ciclo de vida
- Todos los observables del servicio se suscriben en `ngOnInit` y se cancelan automáticamente con `takeUntil(this.destroy$)` y `Subject` en `ngOnDestroy`. Esto previene memory leaks.
- `finalize()` se usa para desactivar los spinners de carga siempre, tanto en éxito como en error.

### Formularios reactivos
- `ReactiveFormsModule` con `FormBuilder` y validadores de Angular (`Validators.required`, `Validators.maxLength`, etc.).
- Los errores se muestran solo cuando el campo ha sido tocado (`touched`), evitando mensajes prematuros.

### Tipado fuerte
- Todas las entidades están tipadas con interfaces TypeScript (`Task`, `CreateTaskPayload`, `UpdateTaskPayload`, `ApiError`).
- Los estados de tarea usan un union type: `'pending' | 'in_progress' | 'done'`.

---

## Guía de estilos

### Paleta de colores
| Variable CSS              | Valor         | Uso |
|---------------------------|---------------|-----|
| `--color-primary`         | `#1e3a8a`     | Encabezados, títulos, fondo header |
| `--color-primary-dark`    | `#0f172a`     | Gradiente del header |
| `--color-primary-light`   | `#2563eb`     | Botones, acentos |
| `--color-accent`          | `#3b82f6`     | Foco de inputs, bordes activos |
| `--color-success`         | `#10b981`     | Estado "Completada", toast éxito |
| `--color-warning`         | `#f59e0b`     | Estado "Pendiente" |
| `--color-danger`          | `#ef4444`     | Botón eliminar, toast de error |

### Sistema de rem
El `font-size` base está fijado en `10px` en `:root`, por lo que `1rem = 10px`. Esto permite usar valores intuitivos:
- `1.6rem` = 16px (texto base)
- `2.4rem` = 24px (título grande)
- `3.2rem` = 32px (padding estándar)

### Metodología BEM
Todos los componentes CSS siguen BEM estrictamente:
```
.task-card              → Bloque
.task-card__title       → Elemento
.task-card--done        → Modificador
```

### Responsive
La app es completamente responsive con breakpoints en:
- `≤ 1024px`: el grid de estadísticas pasa de 4 a 2 columnas.
- `≤ 768px`: layout de una sola columna, padding reducido, header adaptado.
- `≤ 480px`: elementos de texto más compactos.

---

## API consumida

Base URL: `http://localhost:3000/api`

| Método | Endpoint          | Descripción |
|--------|-------------------|-------------|
| GET    | `/tasks`          | Listar todas las tareas |
| GET    | `/tasks/:id`      | Obtener una tarea por ID |
| POST   | `/tasks`          | Crear una nueva tarea |
| PUT    | `/tasks/:id`      | Actualizar una tarea existente |
| DELETE | `/tasks/:id`      | Eliminar una tarea |

### Modelo de tarea

```typescript
interface Task {
  id: string;           // UUID
  title: string;        // 1–100 caracteres
  description: string;  // 0–500 caracteres
  status: 'pending' | 'in_progress' | 'done';
  createdAt: string;    // ISO 8601
  updatedAt: string;    // ISO 8601
}
```

---

## Tests unitarios

La versión actual del frontend **no incluye tests automatizados**. La aplicación ha sido validada manualmente contra el backend en todos los flujos (crear, editar, eliminar, cambiar estado, manejo de errores de red).

### Stack recomendado para incorporar tests

Angular 16 incluye por defecto **Karma + Jasmine**. Si se prefiere una experiencia más cercana a Jest (como el backend), se puede usar [`jest-preset-angular`](https://thymikee.github.io/jest-preset-angular/):

```bash
npm install --save-dev jest jest-preset-angular @types/jest
```

## Decisiones técnicas principales (por qué elegiste X tecnología, por qué esa estructura)
Se tuvo en cuenta las tecnologias sugeridas en el documento de especificaciones en el proyecto y angular 16 es la versión mas moderna que al día de hoy he utilizado.

## Posibles mejoras futuras (qué harías diferente con más tiempo)
Considero que se debo continuar con la implementación de esta arquitectura ya que se cumple funcionalidades como de codigo limpio que nos ayudara a crecer de manera correcta en las funcionalidades del proyecto.

### Qué cubrir en futuras suites

| Componente / Servicio | Tipo de test | Qué validar |
|---|---|---|
| `TaskService` | Unitario | Llamadas HTTP correctas con `HttpClientTestingModule`, mapeo de errores por código |
| `TaskFormComponent` | Unitario | Validaciones reactivas: campo requerido, longitud máxima, estado inválido |
| `TaskCardComponent` | Unitario | Emisión correcta de `@Output()` al hacer clic en acciones |
| `TaskListPageComponent` | Integración | Carga inicial, renderizado de tarjetas, apertura de modales |
| `ConfirmModalComponent` | Unitario | Emisión de `confirmed` y `cancelled` según el botón pulsado |
| `ToastNotificationComponent` | Unitario | Cierre automático a los 4 segundos y cierre manual |
