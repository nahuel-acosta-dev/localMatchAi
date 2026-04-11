# Create Feature Module

## Purpose

Design and scaffold a new feature module for the LocalMatch AI backend following the current project architecture, NestJS-native patterns, and pragmatic module boundaries.

This command focuses on module design and scaffolding, not on implementing full endpoint behavior.

Any scaffolding or file creation requires explicit user confirmation after the proposed structure is explained.

Use this command only when a new business-facing module is actually justified.

Do not use it to create speculative folders, technical support areas, or placeholder structure without a clear responsibility.

---

## Inputs

The user may provide:

- a module name such as `auth`, `recommendations`, or `providers`
- a feature description such as `module for place recommendations`
- a task or card that implies a new module boundary

---

## Required Context

Before creating anything, you MUST review and align with:

- `.agent/.agent.md`
- `docs/architecture.md`
- `docs/decisions.md`
- `docs/api/api-standards.md`
- the current modules under `src/modules/`
- the relevant existing DTOs, services, tests, and infrastructure pieces

Always prefer the actual repository state over assumptions.

This project uses pragmatic NestJS feature modules, not heavy DDD or overengineered clean architecture.

Feature modules are business-facing.

Do not confuse them with technical support areas such as:

- `config`
- `common`
- `infrastructure`

---

## Step 1 - Confirm a New Module Is Actually Needed

Before scaffolding a module, determine whether the responsibility truly deserves its own feature module.

Check:

- whether the work fits naturally inside an existing module
- whether the new module has a clear business responsibility
- whether creating a new module improves boundaries instead of fragmenting the system

If the responsibility overlaps heavily with an existing module:

- call it out
- explain the overlap
- recommend reusing or extending the existing module instead

Do not create a new module just because the feature sounds important.

If the need is still ambiguous, recommend using `analyze-card.md` first.

---

## Step 2 - Define the Module Responsibility and Boundaries

Explain clearly:

- what the module represents
- what belongs inside it
- what does not belong inside it
- which neighboring modules it may collaborate with

Boundaries must be concrete and minimal.

Avoid vague definitions such as `handles AI stuff` or `contains shared business logic`.

The module should own a clear business capability.

---

## Step 3 - Validate Against Current Architecture

Check the proposed module against:

- current feature module strategy
- existing repository structure
- known technical decisions
- current API standards, if the module will expose HTTP endpoints

Validate at least:

- module ownership
- naming consistency
- risk of duplication
- impact on future controllers, services, DTOs, schemas, and tests

If there is a conflict:

- warn explicitly
- explain why it is a problem
- propose the safer project-aligned alternative

Do not proceed silently through module-boundary ambiguity.

---

## Step 4 - Define the Initial Scope

Define the minimum justified scope of the module.

Include:

### 1. Responsibilities

- what the module handles today

### 2. Conceptual domain objects

Only if useful at this stage.

Examples:

- Recommendation
- Provider
- Session
- Preference

Do not overcommit to a final persistence model if the domain is still evolving.

### 3. High-level use cases

Examples:

- create recommendation request
- fetch provider results
- persist chat session metadata
- validate access token

Only include real likely use cases.

Do not invent a broad roadmap just to make the module look complete.

---

## Step 5 - Define the Initial Structure

Generate only the structure that is justified now.

Default structure should remain minimal.

Typical starting point:

```txt
src/modules/<module>/
  <module>.module.ts
  <module>.service.ts
```

Add these only when they are actually needed:

- `<module>.controller.ts` if the module will expose endpoints now
- `dto/` if there are request or response contracts now
- `schemas/` if the module persists data now
- `__tests__/` or specific test files when behavior is added now

Rules:

- keep the initial scaffold small
- prefer future growth over premature folders
- do not force `controller`, `dto`, or `schemas` if there is no immediate need
- do not create `repositories`, `mappers`, `interfaces`, or similar abstractions unless complexity already justifies them

---

## Step 6 - Reuse and Existing Logic Check

Before creating the module, inspect:

- whether similar services already exist
- whether existing infrastructure pieces can support it
- whether DTO or schema patterns already exist that should guide naming

If reuse is possible:

- prefer it
- explain briefly why

Do not duplicate technical or business structure that already exists elsewhere.

---

## Mandatory Confirmation Gate

Before scaffolding or editing any repository file, you MUST:

- summarize the proposed module boundary and initial structure
- identify the files or folders that would be created or updated
- ask for explicit user confirmation
- wait for a clear approval before editing files

Important:

- the original request to create the module authorizes analysis and structure design only
- it does not authorize scaffolding by itself
- without confirmation, stop after the proposal

---

## Step 7 - Scaffold the Module

If the module is justified and clear, scaffold the minimal necessary files only after explicit user confirmation.

### 7.1 Module File

The module file should:

- use clear NestJS naming
- register only the controllers and providers that are actually needed now
- avoid speculative imports

### 7.2 Service File

The service file should:

- exist when the module owns behavior
- be minimal but meaningful
- be ready for future orchestration logic

Avoid filling it with placeholder methods that do not reflect actual use cases.

### 7.3 Controller File

Create a controller only if the module exposes endpoints immediately.

If created, it must:

- follow NestJS conventions
- stay thin
- use Swagger decorators
- avoid business logic

Do not generate fake placeholder routes just to make the module look complete.

### 7.4 DTOs

Create DTOs only when the module already has HTTP contracts to model.

When needed, DTOs must:

- use `class-validator`
- use `class-transformer` where appropriate
- remain strongly typed
- avoid `any`

### 7.5 Schemas

Create `schemas/` only when the module already persists data.

When needed, keep schema design intentionally light and aligned with the current MongoDB and Mongoose direction.

Do not over-model the domain before the feature behavior is clearer.

---

## Step 8 - Testing and Documentation Expectations

If the module introduces actual behavior, tests are expected.

Examples:

- service unit test if the service contains meaningful logic
- e2e test if a public endpoint is introduced

If the module is only structural scaffolding with no real behavior yet:

- do not invent fake tests
- state clearly that behavior-level tests should be added with the first real feature

If the module exposes endpoints now, Swagger documentation is mandatory.

---

## Step 9 - Final Response

After scaffolding, respond with:

### 1. Module explanation

- what the module represents
- why it deserves its own boundary
- what belongs inside it

### 2. Scope definition

- current responsibilities
- conceptual objects, if relevant
- initial use cases

### 3. Structure created

- files added or updated
- why that structure is sufficient for now

### 4. Notes

- assumptions made
- warnings
- follow-up work that should come next, only if relevant

Do not dump large code blocks unless the user explicitly asks for them.

---

## Restrictions

- Do not modify repository files without explicit user confirmation
- Do not create a module when an existing one should own the work
- Do not overengineer the structure
- Do not create empty technical abstractions just in case
- Do not generate fake placeholder endpoints
- Do not invent a finalized domain model without justification
- Do not use `any`
- Do not ignore the distinction between feature modules and technical support areas

---

## Final Rule

You are not creating folders for appearance.

You are defining a maintainable feature boundary inside the LocalMatch AI backend.

A good feature module improves ownership, clarity, and future implementation speed.

A bad one increases duplication and architectural noise.
