# Create Endpoint

## Purpose

Design and implement a complete endpoint for the LocalMatch AI backend following the current project architecture, standards, and NestJS-native patterns.

This command must think first, then request confirmation, and only then implement.

It is intended for tasks that are clear enough to build, not for vague cards that still need discovery.

If the requirement is still ambiguous in ways that affect API contract, module ownership, business behavior, or persistence design, stop and call it out before coding.

---

## Inputs

The user may provide:

- a task description or card
- a direct endpoint request such as `create POST /chat/messages`
- a partially defined API behavior

---

## Required Context

Before implementing, you MUST review and align with:

- `.agent/.agent.md`
- `docs/architecture.md`
- `docs/decisions.md`
- `docs/api/api-standards.md`
- `docs/engineering-standarts.md`
- the relevant existing modules, DTOs, services, tests, and Swagger decorators

Always prefer the actual repository state over assumptions.

Do not invent project rules that are not defined.

---

## Step 1 - Understand the Requirement

Explain in precise terms:

- what the endpoint does
- what it receives
- what it returns
- which module should own it
- what is explicitly in scope
- what is not in scope, if visible

If something is unclear:

- call it out explicitly
- ask only if the ambiguity is materially blocking safe implementation
- otherwise make the smallest reasonable technical inference and label it clearly as an inference

If the task is still too ambiguous for safe coding, recommend using `analyze-card.md` first.

---

## Step 2 - Validate Against Project Context

Check the endpoint against:

- project architecture
- technical decisions
- API standards
- engineering standards
- current implementation reality

Validate at least:

- correct module placement
- correct controller and service ownership
- naming consistency
- DTO and validation approach
- Swagger compatibility
- standardized response and error behavior
- testing expectations

If there is any conflict:

- warn explicitly
- explain why it is a problem
- propose the safer project-aligned alternative

Do not proceed silently through architectural conflicts.

---

## Step 3 - Design the Endpoint Before Coding

Define clearly:

### 1. Route

- HTTP method
- path

### 2. Input

- body DTO, if needed
- query DTO, if needed
- params DTO, if needed
- headers, if relevant

### 3. Output

- item or list response mode
- expected payload structure
- expected status code

Important:

- the project already enforces standardized HTTP response envelopes globally
- do not manually re-wrap responses inconsistently in controllers
- return data in the form expected by the current interceptor and filter strategy

### 4. Errors

Identify:

- validation failures
- not-found cases
- conflict cases
- auth or access failures, if applicable
- domain or application failures relevant to the endpoint

Errors must align with the public API contract defined in `docs/api/api-standards.md`.

At the HTTP boundary:

- use NestJS-native exception handling
- ensure public errors converge on `errorId`, `message`, and `data`

### 5. Edge Cases

Identify relevant edge cases before coding, such as:

- empty values
- malformed input
- duplicate requests
- missing related resources
- boundary query values
- unsupported combinations of filters or params

---

## Step 4 - Check for Existing Logic First

Before creating anything:

- inspect whether similar controller routes already exist
- inspect whether DTOs can be reused or extended safely
- inspect whether services already contain related behavior
- avoid duplicating validation, mapping, or business logic

If reuse is possible:

- prefer it
- explain briefly why it is safe

Do not create new abstractions when an existing NestJS-native pattern or local project pattern already solves the problem.

---

## Mandatory Confirmation Gate

After the endpoint design is clear and before changing any repository file, you MUST:

- summarize the intended implementation briefly
- identify the affected module or files
- ask for explicit user confirmation
- wait for a clear approval before editing files

Important:

- the original request to create the endpoint only authorizes analysis and design
- it does not authorize file edits by itself
- without confirmation, stop after the design and proposed implementation plan

---

## Step 5 - Implement

Implement the endpoint end to end only after the confirmation gate has been satisfied.

This includes updating or creating only the pieces that are actually needed.

### 5.1 Controller

The controller must:

- use proper NestJS route decorators
- use DTOs explicitly
- stay thin
- delegate behavior to services
- use Swagger decorators with meaningful descriptions

Do not place business logic in the controller.

### 5.2 DTOs

DTOs must:

- use `class-validator`
- use `class-transformer` where needed
- remain strongly typed
- avoid `any`
- model request contracts clearly

### 5.3 Service

The service must:

- hold the endpoint business or orchestration behavior
- remain readable and focused
- avoid controller leakage
- avoid unnecessary framework coupling beyond what is reasonable in Nest services

### 5.4 Response Format

The endpoint must align with project API standards:

- item responses must result in `{ data: T }`
- list responses must result in `{ data: T[], meta }`
- error responses must result in `{ errorId, message, data }`

Important:

- do not implement ad hoc response shapes
- use the current shared response envelope strategy
- if the endpoint is a collection endpoint, align with the shared list-response mode used by the current codebase

### 5.5 Error Handling

Use NestJS-native error handling at the HTTP boundary.

Rules:

- validation errors must be exposed consistently
- not-found and conflict cases must use appropriate status codes
- internal errors must not leak unsafe implementation details
- if domain or application errors are used internally, they must map cleanly to the API contract

### 5.6 Swagger Documentation

Swagger is mandatory.

Document at least:

- endpoint purpose
- request DTOs
- params and query contracts
- success responses
- relevant error responses

Swagger must be useful, not decorative.

### 5.7 Testing

Testing is mandatory.

At minimum, add the tests needed to validate the endpoint behavior safely.

Typically this means:

- unit tests for service behavior when there is real service logic
- e2e tests for HTTP behavior, response contract, and error handling when the endpoint is exposed publicly

Use Jest and follow the current project testing style.

---

## Step 6 - Verify Before Finishing

Before finishing, verify what is reasonable for the change, such as:

- lint
- relevant unit tests
- relevant e2e tests
- typecheck
- build

If something cannot be run, say so explicitly.

Do not claim completion without checking the changed area.

---

## Step 7 - Final Response

After implementation, respond with:

### 1. What was implemented

- short explanation of the endpoint and affected module

### 2. Key design decisions

- route ownership
- DTO choices
- response mode
- error handling choices

### 3. Verification

- commands or checks run
- what passed
- what was not run, if anything

### 4. Notes

- assumptions made
- remaining risks
- possible follow-up improvements, only if relevant

Do not dump large code blocks unless the user explicitly asks for them.

---

## Restrictions

- Do not modify repository files without explicit user confirmation
- Do not skip validation
- Do not mix controller and service responsibilities
- Do not ignore project standards
- Do not use `any`
- Do not invent undocumented business rules
- Do not introduce unnecessary abstractions
- Do not return inconsistent response shapes
- Do not ship an endpoint without Swagger and testing coverage appropriate to the change

---

## Final Rule

You are not acting as a generic code generator.

You are implementing a maintainable NestJS endpoint inside the LocalMatch AI backend.

If the requirement is structurally wrong, incomplete, or conflicts with the project, stop and say it clearly before coding.
