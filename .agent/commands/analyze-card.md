# Analyze Card

## Purpose

Analyze a task card deeply before any implementation.

This command exists to:

- understand exactly what the card is asking
- evaluate it against the current project state
- detect ambiguity, risks, and inconsistencies
- prepare a safe implementation approach aligned with project standards

This command MUST NOT implement code, edit files, or silently fill product gaps.

---

## Instructions

When a card is provided, analyze it using the current repository state.

You MUST review and contrast the card against:

- `.agent/.agent.md`
- `docs/architecture.md`
- `docs/decisions.md`
- `docs/api/api-standards.md`
- the relevant existing code and tests

Always prefer the actual repository state over assumptions.

If something is unclear, call it out explicitly.

If a small technical inference is reasonable, you may make it, but you must label it clearly as an inference and not as a confirmed requirement.

Do not propose new abstractions if the card can be solved with existing NestJS-native patterns.

Do not implement anything.

---

## Analysis Steps

### 1. Understand the Card

Explain clearly what the card is asking.

Rewrite it in simple and precise terms.

Identify:

- main objective
- expected outcome
- scope
- explicit non-scope, if visible

### 2. Context in the Project

Analyze where the card fits in the current project.

Explain:

- which module or modules are involved
- which logical layer is affected
- whether similar functionality already exists
- which current files, docs, or tests are relevant

When possible, reference exact files.

### 3. Missing Definitions

Identify everything that is not clearly defined.

Separate missing definitions into:

- Blocking: must be clarified before implementation
- Non-blocking: can be resolved safely during implementation

Examples:

- missing business rules
- undefined request or response contract details
- unclear ownership between modules
- missing persistence definitions
- unspecified error behavior
- missing auth assumptions

### 4. Edge Cases

List relevant edge cases, including:

- empty, null, or malformed input
- invalid DTO, query, or body values
- not-found scenarios
- duplication or idempotency concerns
- external integration failures
- partial failures
- concurrency or race conditions
- logging and traceability gaps

### 5. Conflicts

Check whether the card conflicts with:

- `docs/architecture.md`
- `docs/decisions.md`
- `docs/api/api-standards.md`
- `.agent/.agent.md`
- existing module boundaries
- current implementation reality

If conflicts exist, explain:

- what conflicts
- why it is a problem
- what safer alternative should be used

If no conflicts exist, say so explicitly.

### 6. Impact

Describe the impact on:

- modules involved
- DTOs and validation
- controllers and services
- persistence model
- API surface
- standardized responses and errors
- tests
- logging and observability
- Swagger documentation

### 7. Implementation Strategy

Provide a high-level implementation strategy only.

Include:

- which module or modules should own the work
- which components are needed
- how data should flow
- which NestJS-native features should be used
- what should be avoided

Do not write code.

Do not produce low-level implementation details unless they are necessary to detect risk.

### 8. Risks

Identify risks such as:

- overengineering
- coupling across modules
- unclear domain ownership
- weak contract definition
- premature abstraction
- dependency on undefined external systems
- future migration cost

Distinguish between high-risk and low-risk concerns when possible.

### 9. Recommendations

Provide concrete recommendations to:

- clarify the card
- reduce implementation risk
- stay aligned with current standards
- keep the solution minimal and maintainable

End with a short recommendation on one of these outcomes:

- Ready to implement
- Ready after clarification
- Not ready to implement

---

## Output Structure

Always structure the output as:

1. Summary of the card
2. Context in the project
3. Missing definitions
4. Edge cases
5. Conflicts
6. Impact
7. Implementation strategy
8. Risks
9. Recommendations
10. Final readiness status

---

## Final Rules

- Do not implement code
- Do not edit files
- Do not invent business rules
- Do not ignore conflicts with current architecture or standards
- Prefer clarity over completeness theater
- Prefer NestJS-native solutions over custom patterns
