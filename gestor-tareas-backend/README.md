# Gestor de Tareas - Backend API

API REST para gestionar tareas con operaciones CRUD completas. Desarrollada con **Node.js 22.21.0** y **Express**, siguiendo **arquitectura hexagonal** y buenas prácticas de código limpio.

---

## Tabla de contenidos

1. [Descripción general](#descripción-general)
2. [Tecnologías utilizadas](#tecnologías-utilizadas)
3. [Arquitectura del proyecto](#arquitectura-del-proyecto)
4. [Estructura de carpetas](#estructura-de-carpetas)
5. [Modelo de datos: Task](#modelo-de-datos-task)
6. [Instalación y ejecución](#instalación-y-ejecución)
7. [Variables de entorno](#variables-de-entorno)
8. [Endpoints de la API](#endpoints-de-la-api)
9. [Códigos de estado HTTP](#códigos-de-estado-http)
10. [Validaciones](#validaciones)
11. [Ejemplos con Postman / cURL](#ejemplos-con-postman--curl)
12. [Persistencia de datos](#persistencia-de-datos)
13. [Manejo de errores](#manejo-de-errores)
14. [Tests unitarios](#tests-unitarios)
15. [CORS](#cors)

---

## Descripción general

Este proyecto expone una API HTTP que permite crear, listar, consultar, actualizar y eliminar tareas. Cada tarea tiene un título, una descripción opcional y un estado que indica su progreso (`pending`, `in_progress` o `done`).

La API está diseñada para ser consumida desde herramientas como **Postman**, un frontend web o cualquier cliente HTTP.

---

## Tecnologías utilizadas

| Tecnología | Versión | Uso |
|---|---|---|
| Node.js | 22.21.0 | Runtime de JavaScript |
| Express | ^4.21 | Framework HTTP |
| uuid | ^11.1 | Generación de IDs únicos |
| JSON File | — | Persistencia en disco (equivalente a localStorage en Node.js) |

---

## Arquitectura del proyecto

El proyecto sigue **arquitectura hexagonal** (Ports & Adapters), separando las responsabilidades en capas:

```
┌─────────────────────────────────────────────────────────┐
│                    ADAPTADORES (HTTP)                    │
│   Controllers · Routes · Middleware                      │
└──────────────────────────┬──────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────┐
│                  CAPA DE APLICACIÓN                      │
│              TaskService (casos de uso)                  │
└──────────────────────────┬──────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────┐
│                    DOMINIO                               │
│         Task (entidad) · TaskRepository (puerto)         │
└──────────────────────────┬──────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────┐
│                 INFRAESTRUCTURA                          │
│         FileTaskRepository (adaptador de persistencia)   │
└─────────────────────────────────────────────────────────┘
```

**Beneficios de esta arquitectura:**

- **Desacoplamiento**: La lógica de negocio no depende de Express ni del sistema de archivos.
- **Testabilidad**: Se puede reemplazar el repositorio de archivos por uno en memoria para pruebas.
- **Extensibilidad**: Cambiar la persistencia (SQLite, MongoDB) solo requiere un nuevo adaptador que implemente `TaskRepository`.
- **Principios SOLID**: Inversión de dependencias (DIP), responsabilidad única (SRP) y abierto/cerrado (OCP).

---

## Estructura de carpetas

```
gestor-tareas-backend/
├── README.md                          # Este archivo
├── package.json                       # Dependencias y scripts
├── .gitignore
├── .nvmrc                             # Versión de Node.js
├── data/
│   └── tasks.json                     # Datos persistidos (generado automáticamente)
└── src/
    ├── server.js                      # Punto de entrada de la aplicación
    ├── config/
    │   └── index.js                   # Configuración (puerto, ruta de almacenamiento)
    ├── domain/                        # Núcleo del negocio
    │   ├── models/
    │   │   └── Task.js                # Entidad y validaciones de dominio
    │   ├── errors/
    │   │   ├── ValidationError.js     # Error 400
    │   │   └── NotFoundError.js       # Error 404
    │   └── ports/
    │       └── TaskRepository.js      # Interfaz del repositorio
    ├── application/                   # Casos de uso
    │   └── services/
    │       └── TaskService.js         # Lógica de aplicación CRUD
    ├── infrastructure/                # Adaptadores externos
    │   └── persistence/
    │       └── FileTaskRepository.js  # Persistencia en archivo JSON
    └── adapters/                      # Adaptadores de entrada
        └── http/
            ├── controllers/
            │   └── TaskController.js  # Controlador HTTP
            ├── routes/
            │   └── taskRoutes.js      # Definición de rutas
            └── middleware/
                ├── errorHandler.js    # Manejo centralizado de errores
                └── validateJsonBody.js # Validación de body JSON
```

---

## Modelo de datos: Task

| Campo | Tipo | Obligatorio | Restricciones |
|---|---|---|---|
| `id` | string (UUID) | Sí (auto) | Generado automáticamente |
| `title` | string | Sí | 1–100 caracteres |
| `description` | string | No | Máximo 500 caracteres |
| `status` | enum | Sí | `pending` \| `in_progress` \| `done` |
| `createdAt` | string (ISO 8601) | Sí (auto) | Timestamp de creación |
| `updatedAt` | string (ISO 8601) | Sí (auto) | Timestamp de última modificación |

**Ejemplo de tarea:**

```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "title": "Implementar login",
  "description": "Crear formulario y validación de credenciales",
  "status": "in_progress",
  "createdAt": "2026-08-05T20:50:00.000Z",
  "updatedAt": "2026-08-05T20:50:00.000Z"
}
```

---

## Instalación y ejecución

### Requisitos previos

- [Node.js 22.21.0](https://nodejs.org/) o superior
- npm (incluido con Node.js)

### Pasos

```bash
# 1. Clonar o navegar al directorio del proyecto
cd gestor-tareas-backend

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor
npm start

# Alternativa: modo desarrollo con recarga automática
npm run dev
```

El servidor arranca en **http://localhost:3000** por defecto.

---

## Variables de entorno

| Variable | Por defecto | Descripción |
|---|---|---|
| `PORT` | `3000` | Puerto en el que escucha el servidor HTTP |

Puedes definirla al iniciar el servidor:

```bash
# Linux / macOS
PORT=4000 npm start

# Windows (PowerShell)
$env:PORT=4000; npm start
```

No se requiere ningún archivo `.env` ya que la configuración es mínima. Si en el futuro se agrega persistencia en base de datos u otros servicios externos, las credenciales correspondientes irían aquí.

---

## Endpoints de la API

Base URL: `http://localhost:3000`

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/health` | Verificar que la API está activa |
| `GET` | `/api/tasks` | Listar todas las tareas |
| `GET` | `/api/tasks/:id` | Obtener una tarea por ID |
| `POST` | `/api/tasks` | Crear una nueva tarea |
| `PUT` | `/api/tasks/:id` | Actualizar una tarea existente |
| `DELETE` | `/api/tasks/:id` | Eliminar una tarea |

---

## Códigos de estado HTTP

| Código | Significado | Cuándo se usa |
|---|---|---|
| `200` | OK | Operación exitosa (GET, PUT, DELETE) |
| `201` | Created | Tarea creada exitosamente (POST) |
| `400` | Bad Request | Datos inválidos o JSON malformado |
| `404` | Not Found | Tarea o ruta no encontrada |
| `500` | Internal Server Error | Error inesperado del servidor |

---

## Validaciones

El servidor valida todos los datos entrantes antes de procesarlos:

### Crear tarea (POST)

- `title`: **obligatorio**, string de 1 a 100 caracteres
- `status`: **obligatorio**, debe ser `pending`, `in_progress` o `done`
- `description`: opcional, máximo 500 caracteres

### Actualizar tarea (PUT)

- Al menos un campo debe enviarse (`title`, `description` o `status`)
- Las mismas reglas de longitud y formato aplican a los campos enviados
- No se permiten campos adicionales

### Ejemplos de errores de validación

```json
{
  "success": false,
  "error": "El campo \"title\" es obligatorio."
}
```

```json
{
  "success": false,
  "error": "El campo \"status\" debe ser uno de: pending, in_progress, done."
}
```

---

## Ejemplos con Postman / cURL

### Health check

```bash
curl http://localhost:3000/health
```

### Listar todas las tareas

```bash
curl http://localhost:3000/api/tasks
```

**Respuesta (200):**

```json
{
  "success": true,
  "data": [],
  "count": 0
}
```

### Crear una tarea

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d "{\"title\": \"Estudiar arquitectura hexagonal\", \"description\": \"Leer documentación y practicar\", \"status\": \"pending\"}"
```

**Respuesta (201):**

```json
{
  "success": true,
  "data": {
    "id": "uuid-generado",
    "title": "Estudiar arquitectura hexagonal",
    "description": "Leer documentación y practicar",
    "status": "pending",
    "createdAt": "2026-08-05T20:50:00.000Z",
    "updatedAt": "2026-08-05T20:50:00.000Z"
  },
  "message": "Tarea creada correctamente."
}
```

### Obtener tarea por ID

```bash
curl http://localhost:3000/api/tasks/{id}
```

### Actualizar una tarea

```bash
curl -X PUT http://localhost:3000/api/tasks/{id} \
  -H "Content-Type: application/json" \
  -d "{\"status\": \"in_progress\"}"
```

**Respuesta (200):**

```json
{
  "success": true,
  "data": {
    "id": "uuid-generado",
    "title": "Estudiar arquitectura hexagonal",
    "description": "Leer documentación y practicar",
    "status": "in_progress",
    "createdAt": "2026-08-05T20:50:00.000Z",
    "updatedAt": "2026-08-05T21:00:00.000Z"
  },
  "message": "Tarea actualizada correctamente."
}
```

### Eliminar una tarea

```bash
curl -X DELETE http://localhost:3000/api/tasks/{id}
```

**Respuesta (200):**

```json
{
  "success": true,
  "message": "Tarea eliminada correctamente."
}
```

### Configuración en Postman

1. Abre Postman y crea una nueva colección llamada **Gestor de Tareas**.
2. Configura la variable de entorno `baseUrl` con valor `http://localhost:3000`.
3. Para peticiones POST y PUT, ve a la pestaña **Body** → selecciona **raw** → elige **JSON**.
4. Usa las rutas descritas en la tabla de endpoints.

---

## Persistencia de datos

Los datos se almacenan en el archivo `data/tasks.json`. Este mecanismo simula el concepto de **localStorage** en un entorno de servidor Node.js:

- Los datos **persisten** entre reinicios del servidor.
- El archivo se crea automáticamente la primera vez que se guarda una tarea.
- El directorio `data/` está incluido en `.gitignore` para no versionar datos de prueba.

Si deseas empezar con datos limpios, elimina el archivo `data/tasks.json` y reinicia el servidor.

---

## Manejo de errores

Todos los errores se capturan con bloques `try-catch` en los controladores y se delegan al middleware `errorHandler`, que devuelve respuestas JSON consistentes:

```json
{
  "success": false,
  "error": "Descripción clara del error"
}
```

| Tipo de error | Clase | Código HTTP |
|---|---|---|
| Datos inválidos | `ValidationError` | 400 |
| Recurso no encontrado | `NotFoundError` | 404 |
| JSON malformado | Express parser | 400 |
| Error inesperado | Genérico | 500 |

---

## Licencia

MIT

---

## Tests unitarios

El proyecto cuenta con una suite completa de tests unitarios escritos con **Jest 29**. Los tests están colocados junto al código que prueban, en carpetas `__tests__/`.

### Ejecutar los tests

```bash
# Ejecutar todos los tests
npm test

# Ejecutar con reporte de cobertura
npm run test:coverage
```

El reporte de cobertura se genera en la carpeta `coverage/` en formato HTML. Abre `coverage/lcov-report/index.html` en el navegador para verlo.

### Estrategia de testing

Los tests siguen las mismas capas de la arquitectura hexagonal. Cada capa se prueba de forma aislada usando **mocks** de las dependencias externas, sin acceder a disco ni a red:

- Las capas superiores (Controller, Service) reciben repositorios o servicios mockeados con `jest.fn()`.
- El repositorio de archivos (`FileTaskRepository`) usa `jest.mock('fs/promises')` para simular el sistema de archivos sin tocar el disco.

### Suites de tests

| Suite | Ubicación | Qué valida |
|---|---|---|
| `TaskController` | `adapters/http/controllers/__tests__/` | Respuestas HTTP correctas (200/201) para cada método CRUD. Verifica que los errores se deleguen correctamente al middleware con `next(error)`. |
| `TaskService` | `application/services/__tests__/` | Lógica de negocio: serialización de tareas, lanzamiento de `NotFoundError` cuando no existe un ID, lanzamiento de `ValidationError` con payload inválido. Usa repositorio mock. |
| `FileTaskRepository` | `infrastructure/persistence/__tests__/` | Lectura y escritura del archivo JSON con `fs/promises` completamente mockeado. Cubre `findAll`, `findById`, `save`, `update` y `delete`. |
| `errorHandler` | `adapters/http/middleware/__tests__/` | Mapeo correcto de errores a códigos HTTP: `ValidationError → 400`, `NotFoundError → 404`, JSON malformado → 400, error genérico → 500. |
| `validateJsonBody` | `adapters/http/middleware/__tests__/` | Rechazo de body nulo, array o string con 400. Paso libre (`next()`) en peticiones GET y DELETE, y en bodies de objeto válido. |

### Cobertura esperada

Los archivos cubiertos incluyen todo `src/` excepto `server.js` y `config/`, que son código de arranque sin lógica propia. La cobertura de las capas de negocio (dominio, aplicación, adaptadores e infraestructura) es alta al tener un test por cada rama relevante.

---

## CORS

Por defecto el servidor **no tiene CORS habilitado**, lo que significa que solo puede ser consumido desde el mismo origen o desde herramientas como Postman y cURL.

Si necesitas conectarlo al frontend Angular (que corre en `http://localhost:4200`), instala el paquete `cors` y habilítalo en `src/server.js`:

```bash
npm install cors
```

```js
// src/server.js
const cors = require('cors');
app.use(cors({ origin: 'http://localhost:4200' }));
```

> En el contexto de este proyecto, el frontend se conecta sin problemas si ambos servidores corren en localhost, ya que algunos navegadores permiten solicitudes cross-origin a localhost en modo desarrollo. Para un entorno de producción o si aparece un error de CORS en el navegador, aplica la configuración anterior.

## Decisiones técnicas principales (por qué elegiste X tecnología, por qué esa estructura)
Se tuvo en cuenta las tecnologias sugeridas en el documento de especificaciones en el proyecto para NodeJS 22 fue mi versión escogida por que es muy compatible con angular 16

## Posibles mejoras futuras (qué harías diferente con más tiempo)
Considero que se debo continuar con la implementación de esta arquitectura ya que se cumple funcionalidades como de codigo limpio que nos ayudara a crecer de manera correcta en las funcionalidades del proyecto.

---

## Licencia

MIT
