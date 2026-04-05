# LocalMatch AI — Technical Decisions

## 1. Purpose

This document records the key technical decisions made for the LocalMatch AI backend.

Its goals are:

- capture why decisions were made
- avoid re-discussing already closed topics
- provide context for future contributors
- distinguish clearly between accepted decisions and still-open decisions

This is a compact decision register, not a full ADR repository.

It should evolve as the backend grows.

---

## 2. Accepted Decisions

### D-001 — Use NestJS as the Backend Framework

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

The backend needed:

- modular structure
- strong TypeScript support
- scalable built-in application patterns
- a mature ecosystem for API work

#### Decision

Use **NestJS** as the main backend framework.

#### Consequences

- strong alignment with TypeScript and decorators
- built-in support for modules, DI, pipes, guards, interceptors, and filters
- consistent architecture across the codebase
- some structure overhead compared to smaller frameworks

---

### D-002 — Use TypeScript in Strict Mode

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

The project needs strong contracts and maintainability from the start.

#### Decision

Enable **TypeScript strict mode** across the project.

#### Consequences

- better type safety
- fewer avoidable runtime errors
- clearer data contracts
- more explicit implementation work

---

### D-003 — Use MongoDB with Mongoose

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

The domain is still evolving, especially around conversational data, criteria, and future recommendation flows.

#### Decision

Use **MongoDB** with **Mongoose**.

#### Consequences

- flexible schema evolution
- good integration with NestJS
- suitable for evolving document-shaped data
- requires discipline to avoid schema drift and inconsistent modeling

---

### D-004 — Use Native NestJS Validation at the HTTP Boundary

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

We evaluated schema-first alternatives such as Zod, but the project prioritizes compatibility with NestJS conventions and Swagger.

#### Decision

Use:

- `class-validator`
- `class-transformer`
- `ValidationPipe`

for HTTP request validation.

#### Consequences

- strong integration with NestJS
- strong compatibility with Swagger
- DTO-based validation becomes the default API boundary pattern
- less flexible than Zod for some advanced composition cases

---

### D-005 — Use Native Swagger Integration

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

The backend needs strong API documentation tightly aligned with the codebase.

#### Decision

Use **`@nestjs/swagger`** as the API documentation solution.

#### Consequences

- request and response contracts can stay close to DTOs and controllers
- strong documentation quality is achievable without parallel manual docs
- requires explicit documentation discipline in controllers and DTOs

---

### D-006 — Use Jest as the Main Testing Framework

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

The NestJS ecosystem and starter workflow are most naturally aligned with Jest.

#### Decision

Use **Jest** as the primary testing framework and **Supertest** for HTTP/e2e tests.

#### Consequences

- smooth integration with NestJS testing utilities
- less bootstrap friction than adopting another runner
- consistent testing approach across unit and e2e tests

---

### D-007 — Use Pino for Structured Logging

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

LocalMatch AI is expected to grow beyond simple CRUD behavior and will need useful structured logs for debugging and tracing.

#### Decision

Use **Pino**, integrated through `nestjs-pino`, as the logging solution.

#### Consequences

- high-performance structured logging
- production-friendly log shape
- better fit for future orchestration and tracing needs
- requires disciplined usage to remain valuable

---

### D-008 — Use Docker for Environment Consistency

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

The project needs repeatable local and deployment-friendly environments.

#### Decision

Use **Docker** and `compose.yml` for local API plus MongoDB setup.

#### Consequences

- reproducible environments
- easier onboarding and deployment alignment
- some setup and maintenance overhead

---

### D-009 — Use Feature-Based Modular Architecture

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

We want the codebase to grow around business capabilities rather than around technical chaos.

#### Decision

Organize business-facing code by **feature modules**, currently including:

- `health`
- `chat`
- `places`
- `criteria`

#### Consequences

- clearer ownership and boundaries per business area
- better scalability as features grow
- requires discipline to avoid cross-module coupling

---

### D-010 — Prefer Native NestJS Solutions Before Custom Abstractions

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

Premature custom abstractions often add complexity without real leverage.

#### Decision

Prefer native NestJS mechanisms first, including:

- pipes
- guards
- interceptors
- filters
- decorators
- built-in module patterns

#### Consequences

- better maintainability
- lower cognitive overhead
- stronger consistency with the framework
- less reinvention of existing capabilities

---

### D-011 — Use DTOs for Request Contracts and Explicit Response Documentation

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

The API needs strong request validation and explicit documentation, but not every endpoint necessarily needs a request DTO.

#### Decision

- request-bearing endpoints must use validated DTOs
- response contracts must be documented explicitly with DTOs or Swagger schemas

#### Consequences

- strong API contracts
- predictable request validation
- strong Swagger alignment
- some upfront work per endpoint

---

### D-012 — Standardize API Responses and Enforce Them Globally

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

Frontend integration and long-term consistency require predictable response shapes.

#### Decision

Adopt the standardized API response contract defined in:

- [docs/api/api-standards.md](./api/api-standards.md)

and enforce item responses globally through a shared response interceptor.

#### Consequences

- controllers do not need to hand-wrap item responses individually
- the API contract remains more consistent across endpoints
- list endpoints must follow the agreed internal return shape so the interceptor can wrap them correctly

---

### D-013 — Standardize Error Handling with `errorId` and Centralize It

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

The frontend needs stable error identifiers and the backend needs consistent public error shapes.

#### Decision

All HTTP-facing errors must converge on:

- `errorId`
- `message`
- optional `data`

using a centralized exception filter.

#### Consequences

- stable error contracts for frontend handling and future i18n
- more predictable behavior across modules
- internal errors need deliberate mapping to public API errors

---

### D-014 — Validate Environment Variables at Startup

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

Invalid environment configuration should fail fast rather than create unclear runtime behavior.

#### Decision

Validate environment variables during application startup.

#### Consequences

- earlier detection of config issues
- more predictable runtime behavior
- some additional bootstrap code

---

### D-015 — Use Node.js 24 as the Runtime Baseline

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

We needed a clear and modern runtime target for local development and Docker.

#### Decision

Use **Node.js 24** as the project runtime baseline.

#### Consequences

- consistent local and container runtime target
- access to a modern Node baseline
- requires environment alignment from contributors

---

### D-016 — Use Yarn 4 with Corepack

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

The project required a modern package manager setup with a pinned version and reproducible behavior.

#### Decision

Use **Yarn 4** through **Corepack**, pinned in the project.

#### Consequences

- reproducible package manager behavior
- clearer onboarding and tooling consistency
- requires contributors to use the project-managed Yarn version

---

### D-017 — Use CommonJS During the Initial Phase

**Status:** Accepted  
**Date:** 2026-04-04

#### Context

We wanted to reduce unnecessary friction in the initial NestJS bootstrap and tooling setup.

#### Decision

Use **CommonJS** as the current module system.

#### Consequences

- lower bootstrap friction with Nest tooling
- simpler initial setup
- ESM migration can be revisited later if justified

---

## 3. Open Decisions

### O-001 — Final Domain Model

**Status:** Open

#### Context

The data model is still evolving with the product.

#### Pending Definition

- exact entities such as `Chat`, `Message`, `Criteria`, and others
- document boundaries and shape
- persistence patterns and indexing strategy

---

### O-002 — External Places Provider Strategy

**Status:** Open

#### Context

The product will depend on external place data, but the provider strategy is not closed yet.

#### Pending Definition

- which provider or providers to use
- abstraction strategy
- fallback behavior
- caching and rate-limiting strategy

---

### O-003 — Query DTO and Shared Collection Query Strategy

**Status:** Open

#### Context

The API standard defines pagination, sorting, and filtering conventions, but collection endpoints do not exist yet.

#### Pending Definition

- whether to create reusable shared query DTOs
- how much query behavior should be centralized
- how to keep query DTOs reusable without overabstracting them too early

---

### O-004 — Conversational Flow Architecture

**Status:** Open

#### Context

The product’s core value comes from conversational orchestration and decision-support behavior.

#### Pending Definition

- flow structure
- orchestration boundaries
- state handling strategy
- interaction patterns between `chat`, `criteria`, and `places`

---

### O-005 — AI Core Separation

**Status:** Open

#### Context

The system will eventually contain more complex internal decision logic.

#### Pending Definition

- whether to extract an internal AI core
- boundaries between orchestration logic and AI-specific logic
- when complexity justifies that separation

---

### O-006 — Authentication and User Identity Strategy

**Status:** Open

#### Context

The API standards already assume bearer authentication, but the actual auth design has not been implemented.

#### Pending Definition

- authentication provider and token strategy
- user identity model
- session or token lifecycle rules
- authorization boundaries

---

## 4. Decision Principles

Future decisions should follow these principles:

1. Prefer simplicity over premature complexity
2. Align with NestJS before introducing custom patterns
3. Optimize for maintainability and clarity
4. Avoid overengineering early
5. Evolve decisions based on real system pressure
6. Keep strong consistency across the codebase

---

## 5. Summary

This document captures the technical foundation of the project.

- accepted decisions define the current direction
- open decisions highlight areas still requiring refinement

Together with:

- [docs/architecture.md](./architecture.md)
- [docs/api/api-standards.md](./api/api-standards.md)

this file helps the backend evolve in a controlled, intentional, and scalable way.
