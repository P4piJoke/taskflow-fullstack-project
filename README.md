# TaskFlow

A full-stack project and task management application demonstrating:

- **Spring Boot 3** — REST API, Spring Security, JWT
- **OAuth2 / Keycloak** — Mocked locally; swap to real Keycloak with one config change
- **MongoDB** — Document storage with Spring Data
- **React 18** — Hooks, component composition, protected routing
- **Redux Toolkit** — Global state, async thunks, slices
- **Terraform** — Mock IaC configuration (illustrative)

---

## Architecture

```
┌─────────────────┐        ┌──────────────────────┐        ┌───────────┐
│  React Frontend │  HTTP  │  Spring Boot API      │  Data  │  MongoDB  │
│  (Redux)        │◄──────►│  (Spring Security)    │◄──────►│           │
│  :5173          │        │  :8080                │        │  :27017   │
└─────────────────┘        └──────────────────────┘        └───────────┘
                                       │
                              [Mock JWT — mimics]
                                       │
                            ┌──────────────────┐
                            │  Keycloak (mock)  │
                            │  Real: swap issuer│
                            │  URI in .yml only │
                            └──────────────────┘
```

## Quick Start

```bash
# Start MongoDB
docker-compose up -d mongodb

# Backend
cd backend
./mvnw spring-boot:run

# Frontend
cd frontend
npm install && npm run dev
```

## Default Users (seeded on startup)

| Username | Password | Role  |
|----------|----------|-------|
| admin    | admin123 | ADMIN |
| alice    | alice123 | USER  |
| bob      | bob123   | USER  |

## Switching to Real Keycloak

Only two changes needed:

**1. `backend/src/main/resources/application.yml`** — uncomment:
```yaml
spring:
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: http://localhost:8080/realms/taskflow
```

**2. `SecurityConfig.java`** — remove the `JwtDecoder` bean (the mock one).

Everything else — `KeycloakJwtConverter`, `@PreAuthorize`, controllers — stays identical.

## Project Structure

```
taskflow/
├── backend/                  Spring Boot API
├── frontend/                 React + Redux SPA
├── infrastructure/           Terraform (illustrative)
└── docker-compose.yml
```
