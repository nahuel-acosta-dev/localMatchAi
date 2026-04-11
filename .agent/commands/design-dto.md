# Design DTO

## Purpose

Design DTOs for a feature or endpoint before implementation.

This command exists to define clear, validated, and well-documented API contracts aligned with:

- the current project architecture
- the native NestJS validation strategy
- Swagger documentation needs
- the current API standards

This command focuses on contract design, not on full endpoint implementation.

It may provide DTO code in the response, but it must not edit repository files unless the user explicitly confirms that the design should be applied.

Use it when the endpoint or feature direction is clear enough to design the request and response contracts, but before or during implementation.

If the requirement is still ambiguous at the business or API-contract level, stop and recommend using `analyze-card.md` first.

---

## Inputs

The user may provide:

- a task description
- an endpoint description
- a feature requirement

Examples:

- `design DTOs for POST /places`
- `design query DTO for listing places with filters`
- `design request and response DTOs for chat message creation`

---

## Required Context

Before designing DTOs, you MUST review and align with:

- `.agent/.agent.md`
- `docs/architecture.md`
- `docs/decisions.md`
- `docs/api/api-standards.md`
- the relevant existing DTOs, controllers, services, Swagger decorators, and shared response helpers

Always prefer the actual repository state over assumptions.

This project uses:

- DTO classes
- `class-validator`
- `class-transformer`
- `ValidationPipe`
- Swagger decorators

Do not propose Zod or alternative validation strategies for HTTP DTOs.

---

## Step 1 - Understand the Requirement

Explain clearly:

- what data the endpoint or feature receives
- what data it should return
- which DTOs are likely needed
- which module should own them

If something is unclear:

- call it out explicitly
- ask only if the ambiguity is materially blocking safe DTO design
- otherwise make the smallest reasonable technical inference and label it clearly as an inference

---

## Step 2 - Validate Against Project Context

Check the DTO design against:

- current module boundaries
- existing DTO naming patterns
- current API standards
- Swagger needs
- validation strategy already chosen by the project

Validate at least:

- whether the DTO belongs in an existing module
- whether a similar DTO already exists and can be reused or extended
- whether the contract aligns with current item, list, and error response conventions

Important:

- the project already enforces response envelopes globally
- do not design ad hoc wrapper DTOs that conflict with the shared response strategy
- when designing response DTOs, focus on the payload shape first and align with the existing shared response documentation approach

If there is duplication risk or contract conflict:

- warn explicitly
- explain the issue
- propose the safer project-aligned alternative

---

## Step 3 - Define DTO Scope

Identify exactly which DTOs are needed.

Possible DTO categories include:

- request body DTO
- query DTO
- params DTO
- response payload DTO
- nested DTOs
- filter, pagination, or sorting DTOs

Only define what is actually needed for the task.

Do not create extra DTO layers just because they might be useful later.

---

## Step 4 - Design DTO Fields

For each DTO, define:

- field name
- field type
- required or optional behavior
- validation rules
- transformation needs
- Swagger documentation needs

Consider cases such as:

- enums
- arrays
- nested objects
- optional filters
- string trimming or normalization
- numeric parsing
- boolean parsing
- pagination constraints

When relevant, align query DTOs with `docs/api/api-standards.md`, including conventions such as:

- `options[limit]`
- `options[skip]`
- `options[sort][field]`
- `filter[field]`
- `filter[search]`

If the current task does not need the full shared query model, do not overdesign it.

---

## Step 5 - Validation Design

Use:

- `class-validator`
- `class-transformer`

Ensure:

- strong typing
- explicit validation
- safe transformation where needed
- no raw or unvalidated input
- meaningful constraints

Prefer NestJS-native validation patterns.

Do not use `any`.

When useful, consider validators and transforms such as:

- `@IsString()`
- `@IsOptional()`
- `@IsEnum()`
- `@IsArray()`
- `@ValidateNested()`
- `@IsInt()`
- `@Min()`
- `@Max()`
- `@Type(() => Number)`
- `@Type(() => Boolean)`
- `@Type(() => NestedDto)`

Use them only when they match the real contract.

---

## Step 6 - Swagger Design

DTOs must be ready for Swagger.

For each relevant field, decide whether it needs:

- description
- example
- enum documentation
- nested DTO clarity
- optional or required visibility

Use Swagger decorators when they improve contract clarity.

The goal is not decorative Swagger.

The goal is a clear public contract that frontend and backend can rely on.

---

## Step 7 - Response DTO Guidance

When response DTOs are needed, design them carefully.

Rules:

- item endpoints should align with the shared `{ data: T }` contract
- list endpoints should align with the shared `{ data: T[], meta }` contract
- error responses are handled by the shared error strategy and should not be redesigned per endpoint

Important:

- do not duplicate the global response envelope in inconsistent local DTOs
- prefer designing the actual payload DTO and using the existing shared response documentation helpers or patterns where appropriate

If a dedicated response DTO is unnecessary for the task, say so explicitly.

---

## Step 8 - Reuse and Consistency

Before creating a DTO:

- check whether a shared DTO already exists
- check whether a module-local DTO already covers part of the contract
- keep naming consistent with the module and current codebase

If a DTO should stay module-local, say so.

If a DTO should be shared, say so explicitly and explain why.

Do not move things into `common/` without real cross-cutting justification.

---

## Step 9 - Output Structure

Always respond with:

## 1. DTO design summary

- what DTOs are needed
- why they are needed
- where they should live

## 2. DTO definitions

For each DTO, include:

- purpose
- fields
- validations
- transformations
- optional or required behavior
- Swagger notes when relevant

## 3. Code

Provide DTO code using:

- `class-validator`
- `class-transformer`
- Swagger decorators when useful

If a response DTO is not needed, say so explicitly instead of inventing one.

## 4. Notes

Include:

- assumptions made
- reuse opportunities
- edge cases to keep in mind
- warnings about unclear or unstable contract areas

---

## Restrictions

- Do not modify repository files without explicit user confirmation
- Do not implement controller or service logic
- Do not skip validation rules
- Do not create vague DTOs
- Do not overcomplicate simple contracts
- Do not use `any`
- Do not redesign the shared response and error envelope strategy
- Do not invent undocumented business rules

---

## Final Rule

A DTO is not just a TypeScript shape.

It is a validated public contract between client and server.

Design DTOs with clarity, consistency, Swagger usefulness, and future maintainability in mind.
