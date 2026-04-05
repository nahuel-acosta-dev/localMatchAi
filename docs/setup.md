# LocalMatch AI Backend Bootstrap Prompt

I want you to act as a Staff Backend Engineer specialized in NestJS, TypeScript, MongoDB, Docker, and scalable architecture for AI-powered products.

I need you to guide me through and implement the initial backend installation for my project called LocalMatch AI.

## Project context

I am building the API for a product called LocalMatch AI, a conversational platform that helps users make commercial decisions (restaurants, hotels, coffee shops, bars) through intent interpretation, criteria extraction, missing data detection, external API queries, ranking, and AI-generated explanations.

This backend must be ready as a professional foundation to continue building on top of it.

## Current repos

I have a separate repository for the API:

- `localMatchAi-api`

And another separate repository for the frontend:

- `localMatchAi-front`

I do not want a monorepo for now.
The installation must be done inside `localMatchAi-api`.

## Chosen technical requirements

### Runtime and package manager

- Node.js 24 using nvm
- modern Yarn, not Yarn 1
- use Corepack
- pin the modern Yarn version in the project

### Backend framework

- NestJS
- TypeScript
- strict configuration
- package manager: yarn
- use CommonJS to avoid initial friction with Nest

### Database

- MongoDB
- use Mongoose for persistence and modeling

### HTTP validation and API contracts

- use NestJS native request validation strategy
- use class-based DTOs
- use class-validator
- use class-transformer
- use ValidationPipe as the main strategy
- do not use Zod as the primary validation strategy in the HTTP layer
- prioritize compatibility, ergonomics, and strong Swagger integration

### Configuration

- use `@nestjs/config`
- validate environment variables from the beginning
- include `.env.example`

### Logging

- integrate Pino from day one
- I want structured logging ready to grow
- think of the project as a system with decision traceability, useful for AI flows

### Testing

- configure testing from day one
- use Jest as the primary strategy
- use Supertest for HTTP/e2e or endpoint integration tests
- keep compatibility with Nest’s default approach
- do not use Vitest or Mocha in this bootstrap

### Code quality

- ESLint
- Prettier
- Husky
- lint-staged
- Commitlint with Conventional Commits
- leave everything ready from the beginning

### API documentation

- integrate Swagger from day one
- take full advantage of Nest’s native OpenAPI stack
- document endpoints, params, queries, bodies, responses, and errors properly
- leave a foundation ready for detailed and professional documentation

### Docker

- leave Docker ready from day one
- include Dockerfile
- include `.dockerignore`
- include `docker compose` or `compose.yml` to run at least:
  - the API
  - local MongoDB

## Desired architecture

I do not want an overengineered architecture from minute one, but I do want a clean and scalable foundation.

Respect NestJS, but organize the project with a feature-based modular structure prepared to grow.

Propose and leave a base structure similar to this:

```text
src/
  app.module.ts
  main.ts
  config/
  common/
  modules/
    health/
    chat/
    places/
    criteria/
  infrastructure/
    database/
    logger/
    docs/
```

I do not want an extreme clean architecture full of unnecessary layers from the first commit.
I want a professional, clear, maintainable base that is fully compatible with Nest.

## Important implementation rules

- Do not improvise with unnecessary libraries
- Keep compatibility with the natural NestJS workflow
- If the default Nest starter conflicts with these decisions, adapt the project consciously
- Use the native Nest strategy for validation plus Swagger
- I want a base that is highly documentable and comfortable to grow dynamic endpoints on
- Prioritize strong integration between DTOs, ValidationPipe, Swagger, and testing

## What I need from you

I want you to do the work in this order:

1. Briefly explain the installation plan
2. Show all exact commands to run, in order
3. Create or propose the required base files
4. Explain which dependencies to install and why
5. Configure:
   - Nest
   - Mongoose
   - ConfigModule
   - environment variable validation
   - ValidationPipe
   - class-validator
   - class-transformer
   - Pino
   - Swagger
   - Jest
   - Supertest
   - ESLint
   - Prettier
   - Husky
   - lint-staged
   - Commitlint
   - Docker
6. Propose the initial folder structure
7. Propose `package.json` scripts
8. Propose base files such as:
   - `.env.example`
   - `compose.yml`
   - `Dockerfile`
   - `.dockerignore`
   - `.gitignore`
   - `eslint config`
   - `prettier config`
   - `commitlint config`
   - `Jest configuration`
9. Leave one simple example module working, for example:
   - a `health` module with a `/health` endpoint
10. Leave Swagger accessible
11. Leave the project ready to run locally and in Docker

## Important restrictions

- Do not use Zod as the primary HTTP validation strategy
- Do not build an unnecessarily complex architecture
- Do not replace Jest with Vitest in this bootstrap
- If Nest ships something by default that conflicts with these decisions, call it out and adapt consciously
- I want modern, compatible, production-reasonable decisions
- I want an executable guide, not just theory

## Expected response format

I want you to respond like this:

### 1. Installation plan

### 2. Exact commands

### 3. Dependencies to install

### 4. Final folder structure

### 5. Proposed base files

### 6. package.json scripts

### 7. Final steps to run the project

### 8. Possible future improvements

Whenever files need to be created, show the full content of each file.
Whenever there are alternatives, choose one and justify it briefly.
Do not give me theory only. I need an executable and coherent end-to-end guide.
