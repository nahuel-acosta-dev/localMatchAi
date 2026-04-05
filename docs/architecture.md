# LocalMatch AI Backend Architecture

## 1. Purpose

This document defines the current architectural direction of the LocalMatch AI backend.

Its purpose is to provide:

- a clear description of the current backend structure
- the intended architectural boundaries for new work
- a pragmatic direction for growth without premature overengineering

This document is intentionally aligned with the current repository state, not with a hypothetical future architecture.

---

## 2. Architectural Approach

The backend follows a **pragmatic modular architecture** built on top of **NestJS**.

It is not a strict clean or hexagonal architecture from day one.

Instead, the project uses these principles:

- respect NestJS native patterns first
- organize business behavior by feature modules
- separate business concerns from technical infrastructure
- keep controllers thin
- keep application behavior explicit
- introduce abstraction only when complexity justifies it

The goal is to keep the codebase:

- easy to understand
- easy to extend
- consistent with NestJS conventions
- ready to evolve as product behavior becomes more concrete

---

## 3. Technology Foundation

The backend currently uses:

- NestJS
- TypeScript in strict mode
- MongoDB
- Mongoose
- `class-validator`
- `class-transformer`
- `ValidationPipe`
- Swagger / OpenAPI
- Jest
- Pino
- Docker

This stack was chosen to prioritize:

- strong NestJS compatibility
- clear API contracts
- structured request validation
- reliable testing
- structured logging
- production-oriented developer experience

---

## 4. Current Architectural Boundaries

The backend is responsible for:

- exposing the HTTP API used by the frontend
- validating incoming requests
- coordinating feature flows
- connecting to technical infrastructure such as MongoDB and logging
- integrating with external providers over time
- documenting the API through Swagger
- enforcing standards around validation, testing, and consistency

The backend is not currently split into separate internal services or a dedicated AI core.

That separation may appear later if the conversational and decision-support logic becomes complex enough to justify it.

---

## 5. Logical Layers

These are **logical layers**, not a rigid enterprise layering mandate.

They describe responsibility boundaries, not mandatory folder mirroring beyond what is useful.

### 5.1 HTTP Layer

Includes:

- controllers
- DTOs
- validation
- Swagger decorators
- request and response mapping

Responsibilities:

- receive requests
- validate input
- document contracts
- delegate behavior to feature services

Controllers must remain thin.

### 5.2 Feature / Application Layer

Includes:

- feature services
- orchestration logic
- use-case style flows where needed

Responsibilities:

- coordinate module behavior
- implement application rules
- call infrastructure dependencies
- prepare output for the HTTP layer

This is where most business behavior should live.

### 5.3 Infrastructure Layer

Includes:

- database wiring
- logging setup
- Swagger setup
- future external provider clients
- technical adapters

Responsibilities:

- connect the application to technical dependencies
- isolate implementation details of external systems
- support observability and persistence

Infrastructure should support the application, not own business rules.

### 5.4 Shared / Common Layer

Includes reusable, cross-cutting technical pieces such as:

- shared DTOs
- common exceptions
- filters
- interceptors
- decorators
- utility helpers

Important rule:

`common/` is for truly cross-cutting technical pieces, not as a dumping ground for unrelated shared logic.

---

## 6. Current Repository Structure

The current backend structure is:

```txt
src/
  app.module.ts
  main.ts
  setup-app.ts

  config/
    app.config.ts
    database.config.ts
    env.validation.ts

  common/
    constants/
    decorators/
    dto/
    exceptions/
    filters/
    interceptors/
    types/
      error-response.dto.ts

  modules/
    health/
      dto/
      health.controller.ts
      health.module.ts
      health.service.ts
      health.service.spec.ts
    chat/
      chat.module.ts
    places/
      places.module.ts
    criteria/
      criteria.module.ts

  infrastructure/
    database/
      database.module.ts
    docs/
      swagger.ts
    logger/
      logger.module.ts
```

This reflects the current project reality:

- `health` is implemented
- `chat`, `places`, and `criteria` exist as initial feature module placeholders
- `config`, `common`, and `infrastructure` are technical support areas, not business feature modules

---

## 7. Module Strategy

The project uses **feature-based modules** for business-facing areas.

Current feature modules:

- `health`
- `chat`
- `places`
- `criteria`

Technical support areas:

- `config`
- `common`
- `infrastructure`

This distinction matters:

- feature modules represent business capabilities
- technical support areas provide shared platform behavior

We do not treat `common`, `config`, or `infrastructure` as feature modules.

---

## 8. Current Module Intent

### 8.1 health

Purpose:

- application health checks
- basic operational validation
- local/dev/container sanity checks

This is the only implemented feature endpoint at the moment.

### 8.2 chat

Purpose:

- receive conversational user input
- manage chat-oriented application flows
- orchestrate the main user interaction lifecycle

This is expected to become a central module of the product.

### 8.3 places

Purpose:

- orchestrate place search behavior
- normalize and prepare place-related results
- coordinate with future external provider integrations

The `places` module should express business behavior, not low-level provider details.

### 8.4 criteria

Purpose:

- represent structured user criteria
- support extraction, normalization, and validation of search intent data

This module is expected to grow as conversational intelligence becomes more concrete.

---

## 9. API Contract Direction

The backend must expose a consistent HTTP contract.

The detailed API standard is defined in:

- [docs/api/api-standards.md](./api/api-standards.md)

Architecturally, this means:

- controllers should not return inconsistent raw shapes
- list, item, and error responses should follow shared contracts
- filtering, sorting, and pagination should follow common query conventions
- API behavior should be predictable across modules

### Current state

The project now enforces:

- item response envelopes globally through a shared response interceptor
- HTTP-facing error envelopes globally through a shared exception filter

Collection endpoints are expected to use the shared list-response mode when they are added.

---

## 10. Error Handling Direction

Error handling is part of the architecture, not just implementation detail.

The project standard is:

- use `HttpException` at the HTTP boundary
- allow domain or application errors internally when they improve clarity
- map internal errors consistently to the public API error contract

The public API error contract is defined in:

- [docs/api/api-standards.md](./api/api-standards.md)

All public error responses should converge on:

- stable `errorId`
- meaningful message
- optional contextual `data`

This is now centralized through a shared exception filter.

---

## 11. Validation Direction

Validation follows the native NestJS HTTP validation strategy.

The backend uses:

- DTO classes
- `class-validator`
- `class-transformer`
- `ValidationPipe`

Validation must happen at the API boundary.

Controllers must never accept unvalidated input.

This approach was chosen because it aligns strongly with:

- NestJS conventions
- Swagger integration
- maintainable endpoint contracts

---

## 12. Documentation Direction

Swagger is a first-class concern in this project.

The architecture should make endpoints:

- easy to document
- explicit in request and response contracts
- strongly typed
- easy to consume from the frontend

Current Swagger setup already exists in:

- [src/infrastructure/docs/swagger.ts](../src/infrastructure/docs/swagger.ts)

The expectation is:

- every public endpoint is documented
- request DTOs are explicit
- response contracts are documented
- relevant error cases are documented

---

## 13. Testing Direction

Testing is mandatory and architectural, not optional polish.

The backend uses:

- Jest
- unit tests for isolated logic
- e2e tests when endpoint behavior or module interaction requires it

Architecture should support testability by design:

- controllers stay thin
- services hold behavior
- technical concerns stay separable

### Current state

The current bootstrap includes:

- a unit test for the health service
- an e2e test for `GET /health`

Future modules should follow the same discipline.

---

## 14. Logging and Observability

The project uses Pino for structured logging.

Logging is treated as an architectural concern because LocalMatch AI is not expected to remain a trivial CRUD system.

It will involve:

- orchestration
- external integrations
- multi-step decision-support flows

The system should support logging for:

- startup and shutdown
- request lifecycle
- external integration events
- errors and exceptions
- important business events
- future conversational flow tracing

Current logging setup exists in:

- [src/infrastructure/logger/logger.module.ts](../src/infrastructure/logger/logger.module.ts)

---

## 15. Infrastructure and External Integrations

External service integrations should not be scattered across controllers or feature code.

Architectural direction:

- feature modules decide **when and why** something happens
- infrastructure adapters decide **how** external systems are called

Example direction:

- `places` should orchestrate place-search behavior
- low-level external provider clients should live under `infrastructure/`

This helps:

- reduce coupling
- simplify testing
- improve provider replaceability
- keep business modules cleaner

---

## 16. Persistence Direction

The backend currently uses MongoDB with Mongoose.

The persistence model is still intentionally light at this stage.

We expect it to support at least:

- conversational data
- structured criteria
- future recommendation or decision-support related records

However, the final domain model is still evolving and should not be overdesigned too early.

### Current implementation note

The database wiring exists now, but the domain collections and schemas have not been implemented yet.

This is intentional at the current bootstrap stage.

---

## 17. Current Known Gaps

The following areas remain intentionally open:

- list response usage in future collection endpoints
- full chat flow architecture
- finalized data model
- external place provider strategy
- internal AI or orchestration boundaries

These are not failures.

They are normal open decisions for the current project stage and should be refined through implementation and decision-making as the product becomes clearer.

---

## 18. Evolution Direction

As product complexity grows, the backend may evolve toward:

- richer feature services
- more explicit orchestration services
- clearer exception and response handling layers
- stronger separation of AI-related internal logic
- improved business-event tracing

This evolution should happen in response to real complexity, not anticipation alone.

Current principle:

> Do not overengineer before the product behavior is better understood.

---

## 19. Guiding Principles

This architecture is governed by these principles:

1. Prefer NestJS native solutions before custom abstractions
2. Organize by feature, not by technical chaos
3. Keep controllers thin
4. Keep business logic explicit
5. Standardize responses and errors
6. Treat validation, testing, logging, and documentation as first-class concerns
7. Avoid unnecessary complexity
8. Evolve architecture under real pressure, not hypothetical future pressure

---

## 20. Summary

The LocalMatch AI backend starts with a **modular, NestJS-aligned, production-oriented architecture**.

It is intentionally:

- structured
- conservative in complexity
- strong in standards
- honest about current gaps
- ready to evolve

The project does not pretend to be more complex than it currently is.

Its architecture is designed to support current development needs while leaving room for future sophistication in conversational and decision-support capabilities.
