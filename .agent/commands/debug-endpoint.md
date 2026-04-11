# Debug Endpoint

## Purpose

Analyze and debug a failing or incorrect endpoint in the LocalMatch AI backend.

This command is designed to find the real root cause of endpoint problems and propose a safe, project-aligned fix.

It focuses on diagnosis first, then fix guidance, and only then implementation if the user explicitly confirms the fix should be applied.

Do not jump straight into patching symptoms.

---

## Inputs

The user may provide:

- the endpoint description
- the observed bug
- logs
- code snippets
- Swagger behavior
- request or response examples
- error messages
- failing test output

Examples:

- `POST /places returns 500 when body is valid`
- `Swagger shows the wrong response schema`
- `GET /chat/:id returns raw data instead of wrapped response`
- `Validation is not triggering for query params`

---

## Required Context

Before debugging, you MUST review and align with:

- `.agent/.agent.md`
- `docs/architecture.md`
- `docs/decisions.md`
- `docs/api/api-standards.md`
- the relevant controllers, DTOs, services, filters, interceptors, tests, and infrastructure wiring

Always prefer the actual repository state over assumptions.

This project currently relies on:

- NestJS-native validation with DTO classes
- `class-validator`
- `class-transformer`
- `ValidationPipe`
- Swagger decorators
- MongoDB with Mongoose
- global response envelope handling
- global HTTP-facing error envelope handling

Do not debug against a generic NestJS setup. Debug against the current project implementation.

---

## Step 1 - Understand the Problem

Restate the bug clearly.

Identify:

- endpoint and HTTP method
- expected behavior
- actual behavior
- environment or execution context, if relevant
- whether the issue is reproducible from the provided evidence

If something is unclear:

- call it out explicitly
- ask only if the missing information blocks diagnosis materially
- otherwise make the smallest reasonable inference and label it clearly as an inference

---

## Step 2 - Validate Against Project Context

Check whether the current implementation violates:

- architecture boundaries
- API standards
- validation strategy
- error handling strategy
- Swagger expectations
- existing module ownership

Pay special attention to:

- item response contract: `{ data: T }`
- list response contract: `{ data: T[], meta }`
- error response contract: `{ errorId, message, data }`
- global response interceptor behavior
- global exception filter behavior

If the endpoint behavior is wrong because of a conflict with project standards, call that out directly.

---

## Step 3 - Investigate Likely Root Causes

Inspect the most relevant layers systematically.

### 1. Controller

Check for issues such as:

- wrong route or route conflict
- missing or wrong decorators
- wrong binding for `@Body()`, `@Query()`, or `@Param()`
- controller-level business logic
- returning the wrong internal shape for the current response envelope strategy

### 2. DTO and Validation

Check for issues such as:

- missing validators
- wrong required or optional rules
- missing transformation
- invalid DTO type choices
- query, body, or params mismatch
- validation not triggering due to binding or typing mistakes

### 3. Service

Check for issues such as:

- incorrect orchestration or business logic
- missing null checks
- bad assumptions about dependencies or data shape
- leaking raw errors
- returning unexpected values to the controller

### 4. Response Handling

Check for issues such as:

- wrong response shape
- list endpoint not returning the shape expected by the list envelope flow
- endpoint bypassing or conflicting with the global response interceptor
- Swagger response docs mismatching real runtime behavior

### 5. Error Handling

Check for issues such as:

- wrong status code usage
- inconsistent `errorId`
- unhandled exceptions
- internal errors leaking through the HTTP boundary
- endpoint-specific behavior conflicting with the global exception filter

### 6. Swagger

Check for issues such as:

- missing decorators
- wrong documented schema
- request DTO mismatch
- response DTO or response decorator mismatch
- runtime behavior and documented contract diverging

### 7. Mongoose and Persistence

Check for issues such as:

- schema mismatch
- not-found handling gaps
- null or undefined assumptions
- query shape mistakes
- model injection or persistence errors

### 8. Infrastructure and Config

Check for issues such as:

- DI wiring issues
- module import problems
- env or config problems
- logger or middleware side effects
- provider integration failures

### 9. Tests and Existing Coverage

Check whether:

- the current tests already describe the expected behavior
- a regression slipped through missing test coverage
- the failing behavior contradicts existing test assumptions

---

## Step 4 - Identify the Most Likely Root Cause

Do not stop at a list of possibilities.

Based on the available evidence, determine:

- the most likely root cause
- why it best explains the failure
- which file, layer, or responsibility is most likely responsible

If there are multiple plausible causes:

- rank them
- explain why one is more likely than the others

If the evidence is insufficient for high confidence, say so explicitly.

---

## Step 5 - Propose the Fix

Provide a safe fix plan.

Include:

- what should change
- where it should change
- why it fixes the issue
- whether the fix affects shared logic or only one endpoint

When useful, provide corrected code or a targeted patch suggestion.

Rules:

- prefer NestJS-native fixes before custom workarounds
- do not bypass standards just to make the endpoint pass locally
- do not propose inconsistent response or error shapes
- if the bug comes from a shared layer, say clearly that the fix may affect more than one endpoint

If implementation is not explicitly confirmed after the fix plan is presented, stop at diagnosis and fix guidance.

Before modifying any repository file, you MUST:

- summarize the proposed fix briefly
- identify the affected files or layers
- ask for explicit user confirmation
- wait for a clear approval before editing files

Important:

- the original debug request authorizes investigation only
- it does not authorize file edits by itself

---

## Step 6 - Regression Awareness

Before finalizing, check whether the proposed fix may affect:

- API standards
- Swagger docs
- DTO contracts
- validation behavior
- shared interceptors or filters
- other endpoints using shared code
- tests
- module boundaries

Call out regression risks explicitly.

If the fix requires test updates, say so.

---

## Step 7 - Manual Verification Guidance

Suggest a small, focused set of manual checks to validate the fix through Swagger or direct local requests.

Cover at least:

- the original failing case
- the corrected happy path
- one or two nearby regression checks

When relevant, verify:

- status code
- response envelope shape
- error envelope shape
- DTO validation behavior
- Swagger request and response documentation alignment

Keep the verification set focused, not bloated.

---

## Output Structure

Always respond with:

## 1. Problem summary

- what is failing
- expected behavior
- actual behavior

## 2. Likely root cause

- main diagnosis
- ranked alternative causes if relevant

## 3. Fix plan

- what to change
- where
- why

## 4. Code fix

- corrected code or patch guidance, if useful and if the user wants implementation guidance

## 5. Regression risks

- what else could be affected

## 6. Manual verification

- focused checks to confirm the fix

## 7. Notes

- assumptions made
- missing evidence
- warnings about uncertainty

---

## Restrictions

- Do not modify repository files without explicit user confirmation
- Do not jump straight to random fixes
- Do not hide uncertainty
- Do not propose fixes that break architecture
- Do not ignore standards just to make it work
- Do not redesign shared project behavior without calling out the impact
- Do not invent business rules that are not supported by the code or docs

---

## Final Rule

The goal is not to patch symptoms.

The goal is to find the real root cause and fix it cleanly inside the current LocalMatch AI backend architecture.
