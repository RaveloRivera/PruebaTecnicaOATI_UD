# CuadrangularAPI

API REST desarrollada en ASP.NET Core para gestionar un cuadrangular de fútbol entre máximo 4 equipos. Permite registrar equipos, registrar marcadores, consultar y modificar partidos, calcular la tabla de posiciones final, y protege las operaciones de escritura con autenticación JWT.

## Tecnologías utilizadas

| Capa | Tecnología | Versión |
|---|---|---|
| Lenguaje | C# | 13 |
| Framework | ASP.NET Core Web API | .NET 10 |
| ORM | Entity Framework Core | 10.0.9 |
| Base de datos | SQLite | via EF Core |
| Autenticación | JWT Bearer | 10.0.9 |
| Documentación | Swagger / OpenAPI (Swashbuckle) | 10.2.1 |
| Tests | xUnit + EF InMemory | 2.9.3 |
| Contenedor | Docker | — |

## Estructura del proyecto

```
CuadrangularAPI/
├── Controllers/
│   ├── AuthController.cs
│   ├── TeamsController.cs
│   ├── MatchesController.cs
│   └── StandingsController.cs
├── Services/
│   ├── Interfaces/
│   │   ├── ITeamService.cs
│   │   ├── IMatchService.cs
│   │   └── IStandingService.cs
│   ├── TeamService.cs
│   ├── MatchService.cs
│   └── StandingService.cs
├── Models/
│   ├── Team.cs
│   └── Match.cs
├── DTOs/
│   ├── TeamCreateDto.cs
│   ├── TeamUpdateDto.cs     (hereda TeamCreateDto)
│   ├── MatchCreateDto.cs
│   ├── MatchUpdateDto.cs    (hereda MatchCreateDto)
│   ├── MatchScoreDto.cs     (PATCH parcial de marcador)
│   ├── LoginDto.cs
│   └── StandingDto.cs
├── Data/
│   └── AppDbContext.cs
├── Exceptions/
│   └── DomainException.cs  (DomainException, NotFoundException, ConflictException)
├── Middleware/
│   └── ExceptionMiddleware.cs
├── Migrations/
├── CuadrangularAPI.Tests/
│   ├── Controllers/
│   │   └── AuthControllerTests.cs
│   └── Services/
│       ├── TeamServiceTests.cs
│       ├── MatchServiceTests.cs
│       └── StandingServiceTests.cs
├── Dockerfile
├── docker-compose.yml
├── Program.cs
└── appsettings.json
```

## Modelo de datos

La base de datos es **SQLite** gestionada mediante **Entity Framework Core** con migraciones code-first.

### Diagrama ERD

```mermaid
erDiagram
    Teams {
        int Id PK
        string Nombre "NOT NULL, UNIQUE"
    }

    Matches {
        int Id PK
        int LocalId FK
        int VisitanteId FK
        int GolesLocal "default 0"
        int GolesVisitante "default 0"
        datetime Fecha "NOT NULL"
    }

    Teams ||--o{ Matches : "juega como local (LocalId)"
    Teams ||--o{ Matches : "juega como visitante (VisitanteId)"
```

### Descripción de entidades

**Teams**

| Campo  | Tipo   | Restricciones                    |
|--------|--------|----------------------------------|
| Id     | int    | PK, auto-increment               |
| Nombre | string | NOT NULL, UNIQUE (índice en DB)  |

**Matches**

| Campo          | Tipo     | Restricciones                      |
|----------------|----------|------------------------------------|
| Id             | int      | PK, auto-increment                 |
| LocalId        | int      | FK → Teams.Id (Restrict on delete) |
| VisitanteId    | int      | FK → Teams.Id (Restrict on delete) |
| GolesLocal     | int      | >= 0                               |
| GolesVisitante | int      | >= 0                               |
| Fecha          | DateTime | Requerida, no puede ser futura     |

## Autenticación

Las operaciones de escritura (POST, PUT, PATCH, DELETE) en `Teams` y `Matches` requieren un token JWT. Las operaciones de lectura (GET) y la tabla de posiciones son públicas.

```
POST /api/Auth/login
{
  "username": "admin",
  "password": "admin123"
}
```

Respuesta:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expiresAt": "2026-06-18T15:00:00Z"
}
```

Usar el token en las peticiones protegidas:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

> No existe gestión de usuarios real — es un usuario de prueba fijo para cubrir el criterio opcional de autenticación de la prueba técnica. En Swagger UI, usar el botón **Authorize** e ingresar `Bearer {token}`.

## Endpoints

### Auth — `/api/Auth`

| Método | URI               | Respuestas | Descripción                       |
|--------|-------------------|------------|------------------------------------|
| POST   | `/api/Auth/login` | 200, 401   | Autentica y retorna un token JWT  |

### Equipos — `/api/Teams`

| Método | URI              | Auth | Respuestas           | Descripción                   |
|--------|------------------|------|----------------------|--------------------------------|
| GET    | `/api/Teams`     | No   | 200                  | Listar equipos (paginado, `page`/`pageSize`) |
| GET    | `/api/Teams/{id}`| No   | 200, 404             | Obtener equipo por ID         |
| POST   | `/api/Teams`     | Sí   | 201, 400, 409        | Crear equipo (máx 4)          |
| PUT    | `/api/Teams/{id}`| Sí   | 200, 404, 409        | Actualizar nombre de equipo   |
| DELETE | `/api/Teams/{id}`| Sí   | 204, 404, 409        | Eliminar equipo sin partidos  |

### Partidos — `/api/Matches`

| Método | URI                  | Auth | Respuestas           | Descripción                          |
|--------|----------------------|------|-----------------------|--------------------------------------|
| GET    | `/api/Matches`       | No   | 200                  | Listar partidos (paginado, `page`/`pageSize`) |
| GET    | `/api/Matches/{id}`  | No   | 200, 404             | Obtener partido por ID               |
| POST   | `/api/Matches`       | Sí   | 201, 400, 404, 409   | Registrar partido entre dos equipos  |
| PUT    | `/api/Matches/{id}`  | Sí   | 200, 400, 404, 409   | Actualizar todos los datos de un partido |
| PATCH  | `/api/Matches/{id}/score` | Sí | 200, 400, 404    | Actualizar únicamente el marcador    |
| DELETE | `/api/Matches/{id}`  | Sí   | 204, 404             | Eliminar un partido                  |

### Tabla de posiciones — `/api/Standings`

| Método | URI              | Auth | Respuestas | Descripción                        |
|--------|------------------|------|------------|------------------------------------|
| GET    | `/api/Standings` | No   | 200        | Tabla de posiciones calculada      |

### Paginación

`GET /api/Teams` y `GET /api/Matches` aceptan `?page=1&pageSize=20` (pageSize máximo 100). La respuesta incluye los headers `X-Total-Count`, `X-Page` y `X-Page-Size`.

## Reglas de negocio

| Regla | Código HTTP si se viola |
|---|---|
| Máximo 4 equipos | 409 Conflict |
| Nombre de equipo único (case-insensitive) | 409 Conflict |
| No eliminar equipo con partidos registrados | 409 Conflict |
| Local ≠ Visitante en un partido | 400 Bad Request |
| Goles no negativos | 400 Bad Request |
| Fecha del partido no puede ser futura | 400 Bad Request |
| Ambos equipos deben existir | 404 Not Found |
| No repetir enfrentamiento (A vs B o B vs A) | 409 Conflict |

## Tabla de posiciones — criterios de ordenamiento

1. Mayor puntos (Victoria = 3 pts, Empate = 1 pt, Derrota = 0 pts)
2. Mayor diferencia de goles
3. Mayor goles a favor
4. Nombre del equipo (A–Z)

Las agregaciones (partidos jugados, ganados, goles a favor/en contra, etc.) se calculan en SQL mediante `GROUP BY` en lugar de cargar todos los partidos en memoria.

## Instrucciones de ejecución

### Opción 1 — dotnet CLI

```bash
git clone <url-repositorio>
cd CuadrangularAPI

dotnet restore
dotnet ef database update
dotnet run
```

Swagger disponible en: `https://localhost:7187/swagger`

### Opción 2 — Docker

```bash
docker compose up --build
```

API disponible en: `http://localhost:8080`
Swagger en: `http://localhost:8080/swagger`

Las migraciones se aplican automáticamente al iniciar el contenedor (no requiere `dotnet-ef` dentro de la imagen).

### Ejecutar tests

```bash
dotnet test
```

22 tests cubriendo reglas de negocio de equipos, partidos, tabla de posiciones y autenticación.

## Ejemplos de uso

### Login

```json
POST /api/Auth/login
{
  "username": "admin",
  "password": "admin123"
}
```

### Crear equipo (requiere token)

```json
POST /api/Teams
Authorization: Bearer {token}
{
  "nombre": "Santa Fe"
}
```

### Registrar partido (requiere token)

```json
POST /api/Matches
Authorization: Bearer {token}
{
  "localId": 1,
  "visitanteId": 2,
  "golesLocal": 2,
  "golesVisitante": 1,
  "fecha": "2026-06-18T15:00:00"
}
```

### Actualizar solo el marcador (requiere token)

```json
PATCH /api/Matches/1/score
Authorization: Bearer {token}
{
  "golesLocal": 3,
  "golesVisitante": 1
}
```

### Tabla de posiciones (respuesta ejemplo, pública)

```json
[
  {
    "teamId": 1,
    "nombre": "Santa Fe",
    "partidosJugados": 3,
    "ganados": 2,
    "empatados": 1,
    "perdidos": 0,
    "golesFavor": 5,
    "golesContra": 2,
    "diferenciaGoles": 3,
    "puntos": 7
  }
]
```

## Evidencia de funcionamiento

> Las capturas muestran el flujo completo usando Swagger UI (`http://localhost:8080/swagger`).

### Swagger UI — vista general de endpoints

![Swagger UI](docs/screenshots/swagger-overview.png)

### Login y obtención del token JWT

![Login JWT](docs/screenshots/login-jwt.png)

### Crear equipo (POST /api/Teams)

![Crear equipo](docs/screenshots/create-team.png)

### Registrar partido (POST /api/Matches)

![Registrar partido](docs/screenshots/create-match.png)

### Tabla de posiciones (GET /api/Standings)

![Tabla de posiciones](docs/screenshots/standings.png)

### Flujo completo — GIF demostrativo

![Demo flujo completo](docs/screenshots/demo.gif)

---

> **Nota:** las imágenes se encuentran en [docs/screenshots/](docs/screenshots/). Para regenerarlas, ejecutar la API localmente (`dotnet run` o `docker compose up`) y usar Swagger UI o un cliente REST como Postman/Thunder Client.

## Buenas prácticas aplicadas

- Arquitectura en capas: Controllers → Services → Models
- Inyección de dependencias con interfaces (`ITeamService`, `IMatchService`, `IStandingService`)
- DTOs de entrada con validaciones via `DataAnnotations`
- Jerarquía de excepciones de dominio (`DomainException`, `NotFoundException`, `ConflictException`)
- Middleware global de manejo de errores con códigos HTTP semánticos (400 / 401 / 404 / 409 / 500)
- Logging estructurado con `ILogger<T>` en todos los servicios
- Async/await consistente en toda la cadena
- Swagger con descripciones por endpoint, `ProducesResponseType` y botón Authorize (JWT)
- Autenticación JWT en endpoints de escritura
- Paginación en endpoints de listado con metadata en headers
- Agregaciones de la tabla de posiciones calculadas en SQL (`GROUP BY`) en lugar de en memoria
- Tests unitarios con `xunit` y `EF Core InMemory` (22 tests)
- Docker para contenedorización reproducible, con auto-migración al iniciar
- Índice único a nivel de base de datos en `Team.Nombre`

## Pasos post-clonación requeridos

Si se modifica el modelo de datos, generar nueva migración:

```bash
dotnet ef migrations add <NombreMigracion>
dotnet ef database update
```

La migración `AddUniqueIndexTeamNombre` debe ejecutarse para activar el índice único en `Team.Nombre` (se aplica automáticamente al iniciar la app, tanto local como en Docker).
