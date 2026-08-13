# Instituto 


## 1. Instalar dependencias

```bash
npm install
```

## 2. Crear el usuario administrador (solo la primera vez)

Este script crea el usuario admin directamente en `db.json`, con la
contraseña ya encriptada (bcrypt), lista para que la API la pueda validar:

```bash
npm run seed:admin
```

Credenciales por defecto:
- **Email:** `admin@instituto.com`
- **Password:** `admin123`

## 3. Levantar la API simulada (puerto 3000)

En una terminal:

```bash
npm run api
```

Esto levanta `json-server-auth` sobre `db.json`, usando `routes.json` para
proteger los recursos (`cursos`, `docentes`, `estudiantes`, `matriculas`):
solo un usuario logueado (con JWT válido) puede leerlos o escribirlos.

Rutas relevantes que expone automáticamente:
- `POST /login` -> `{ accessToken }` (JWT)
- `POST /register` -> `{ accessToken }` (JWT)
- `GET/POST/PATCH/PUT/DELETE /cursos`, `/docentes`, `/estudiantes`, `/matriculas`

## 4. Levantar la app Angular (puerto 4200)

En **otra** terminal (con la API del paso 3 corriendo):

```bash
npm start
```

Abre `http://localhost:4200`, inicia sesión con el admin de arriba (o
regístrate como usuario nuevo desde la pantalla de login).

## Cómo funciona el JWT

1. `AuthService.login()` hace `POST /login`, recibe el `accessToken`.
2. El token se guarda en `localStorage` (`instituto_token`).
3. Un `HttpInterceptor` (`auth.interceptor.ts`) agrega automáticamente el
   header `Authorization: Bearer <token>` a **todas** las peticiones
   siguientes hacia la API.
4. Las rutas protegidas en `routes.json` (`660`) rechazan con `401` a
   cualquier petición sin un token válido.

## Notas importantes

- `db.json` es una base de datos de archivo plano: cualquier cambio hecho
  desde la app (crear/editar/borrar) se persiste ahí mientras `npm run api`
  esté corriendo.
- El rol del usuario (`admin` / `usuario`) SIEMPRE se fuerza a `usuario`
  en el registro desde el formulario, tal como en la versión anterior. Sin
  embargo, como esto es una API simulada de prototipado (no un backend de
  producción), un usuario técnicamente podría manipular la petición HTTP
  directamente y enviar otro rol; en un entorno real esa validación debe
  reforzarse también del lado del servidor.
- Los cursos usan `docenteId` como referencia opcional a un docente. Se
  omite esa propiedad por completo cuando no hay docente asignado (en vez
  de guardar `null`), porque `json-server` tiene un bug conocido con
  claves foráneas en `null` durante el borrado en cascada.



# Sistema de Gestión Académica — Instituto

Aplicación web desarrollada con **Angular 18** y **TypeScript** como parte del Proyecto 6.
Permite administrar estudiantes, docentes, cursos, matrículas e historial académico,
con persistencia de datos en **localStorage** (sin backend externo).

---

## Tecnologías utilizadas

| Tecnología | Versión |
|---|---|
| Angular | 18.x |
| TypeScript | 5.5.x |
| Bootstrap | 5.3.x (grid y utilidades) |
| Node.js | 18+ recomendado |
| npm | 9+ |

---

## Arquitectura del proyecto

```
src/app/
├── models/               # Interfaces y clases de dominio
│   ├── estudiante.model.ts
│   ├── docente.model.ts
│   ├── curso.model.ts
│   └── matricula.model.ts   ← incluye clase RegistroAcademico
│
├── services/             # Servicios con CRUD en localStorage
│   ├── local-storage.service.ts  ← servicio genérico base (abstracto)
│   ├── estudiante.service.ts
│   ├── docente.service.ts
│   ├── curso.service.ts
│   └── matricula.service.ts
│
├── pipes/                # Pipes personalizados
│   ├── estado-matricula.pipe.ts  ← 'activa' → 'En curso'
│   ├── nombre-completo.pipe.ts   ← formatea apellidos + nombres
│   └── nota.pipe.ts              ← null → 'Pendiente'
│
├── directives/           # Directivas personalizadas
│   ├── estado-fila.directive.ts  ← atributo: colorea <tr> según estado
│   └── vacio.directive.ts        ← estructural: muestra bloque si lista vacía
│
└── components/
    ├── home/             ← página de inicio (landing) con Bootstrap
    ├── navbar/           ← navegación superior con routerLinkActive
    ├── estudiantes/      ← listado + formulario reactivo
    ├── docentes/         ← listado + formulario reactivo
    ├── cursos/           ← listado + formulario reactivo
    ├── matriculas/       ← listado + formulario reactivo + cambio de estado/nota
    ├── historial/        ← historial académico con estadísticas por estudiante
    └── shared/
        ├── tabla-generica/     ← componente reutilizable de tabla con @Input/@Output
        └── confirm-dialog/     ← modal de confirmación reutilizable
```

---

## Características implementadas

### Módulos y organización
- Arquitectura standalone (Angular 18 moderno, sin NgModules).
- Lazy loading por ruta con `loadComponent()`.
- Organización modular por carpetas: `models`, `services`, `pipes`, `directives`, `components`.

### Página de inicio
- Ruta `/inicio` (raíz `/` redirige aquí) con encabezado propio, sección hero,
  accesos rápidos a Estudiantes/Cursos/Docentes/Matrículas, y bandas
  informativas ("Instituciones que confían en nosotros" y "Solución para tu
  intuición"), maquetadas con el grid y utilidades de **Bootstrap 5**.
- El navbar interno (usado en el resto de la app) se oculta en `/inicio` para
  mostrar el encabezado propio de la landing.

### Interfaces y clases
- Interfaces: `Estudiante`, `Docente`, `Curso`, `Matricula`.
- Clase: `RegistroAcademico` — envuelve una `Matricula` y agrega métodos de dominio
  (`estaAprobada()`, `estaEnCurso()`, `estaRetirada()`).
- Tipos auxiliares: `EstadoMatricula`, `MatriculaFormValue`, etc.

### Servicios
- `LocalStorageService<T>` — servicio genérico abstracto que maneja CRUD y
  emite cambios con `BehaviorSubject` (RxJS).
- Cada servicio de entidad lo extiende y agrega lógica propia:
  - `MatriculaService` valida duplicados y cupo máximo al matricular.

### Pipes personalizados
| Pipe | Uso |
|---|---|
| `estadoMatricula` | Transforma `'activa'` → `'En curso'` |
| `nombreCompleto` | `{ nombres, apellidos }` → `'Apellidos, Nombres'` |
| `nota` | `null` → `'Pendiente'`, número → `'15.0'` |

### Directivas personalizadas
| Directiva | Tipo | Función |
|---|---|---|
| `appEstadoFila` | Atributo | Colorea el fondo de una fila `<tr>` según el estado de la matrícula |
| `*appVacio` | Estructural | Muestra el contenido solo si la colección está vacía |

### Formularios reactivos
Todos los formularios usan `ReactiveFormsModule` con `FormBuilder`:
- Validaciones: `required`, `minLength`, `pattern`, `min`, `max`, `email`.
- Validación cruzada de duplicados (DNI, código de curso).
- `markAllAsTouched()` para mostrar errores al intentar enviar con campos vacíos.

### Componentes reutilizables
- `TablaGenericaComponent`: recibe columnas y filas genéricas, emite `editar`/`eliminar`.
- `ConfirmDialogComponent`: modal de confirmación reutilizable en todos los listados.

---

## Instalación

### Requisitos previos
- Node.js 18 o superior: https://nodejs.org
- npm 9 o superior (viene con Node.js)

### Pasos

```bash
# 1. Clona el repositorio

cd instituto-app

# 2. Instala las dependencias
npm install

# 3. Inicia el servidor de desarrollo
npm start
```

La aplicación abrirá en **http://localhost:4200**.

---

## Ejecución

```bash
# Servidor de desarrollo con recarga automática
npm start
# o equivalente:
ng serve

# Compilar para producción
npm run build
```
