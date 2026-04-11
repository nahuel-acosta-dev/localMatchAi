# Feature and Bug Workflow

## Purpose

This document defines the recommended working flow for implementing new features and fixing bugs in the LocalMatch AI backend.

It is meant to help developers use the current project commands and standards in a consistent order.

This is a project workflow document, not an agent command.

---

## Principles

- Start with clarity before implementation
- Prefer existing module boundaries before creating new ones
- Use NestJS-native patterns
- Follow `.agent/.agent.md` for response language and confirmation behavior
- Keep API contracts consistent with `docs/api/api-standards.md`
- Validate with tests and manual Swagger checks before closing the work
- End with a clean branch and commit proposal

---

## Happy Path

Use this flow when implementing a new feature or endpoint.

### 1. Analyze the task

Use:

- [`.agent/commands/analyze-card.md`](../../.agent/commands/analyze-card.md)

Goal:

- understand the task
- detect ambiguity
- validate against architecture, decisions, and API standards
- identify risks before coding

### 2. Create a feature module if needed

Use only if the task introduces a truly new business boundary:

- [`.agent/commands/create-feature-module.md`](../../.agent/commands/create-feature-module.md)

Goal:

- confirm whether a new module is justified
- avoid overlap with existing modules
- scaffold the minimal module structure if needed

Important:

- do not create a new module when the work should live inside an existing one

### 3. Design DTOs if needed

Current note:

- there is no dedicated `design-dto` command yet
- for now, DTO design is handled inside endpoint analysis and endpoint creation

Goal:

- define request contracts clearly
- validate body, query, and params correctly
- keep Swagger and validation aligned

### 4. Create the endpoint

Use:

- [`.agent/commands/create-endpoint.md`](../../.agent/commands/create-endpoint.md)

Goal:

- implement the endpoint end to end
- keep controllers thin
- use DTOs, service ownership, Swagger, testing, and the shared response and error strategy

### 5. Suggest manual tests

Use:

- [`.agent/commands/suggest-manual-tests.md`](../../.agent/commands/suggest-manual-tests.md)

Goal:

- generate realistic Swagger-based manual checks
- verify happy path, validation, edge cases, and error handling

### 6. Manual verification

Run the suggested Swagger checks manually.

Typical checks include:

- valid request behavior
- validation failures
- error envelope shape
- item or list response envelope shape
- auth behavior, if applicable

### 7. Suggest branch and commit

Use:

- [`.agent/commands/suggest-branch-and-commit.md`](../../.agent/commands/suggest-branch-and-commit.md)

Goal:

- propose a clean branch name
- propose one or more atomic commit messages
- avoid mixing concerns in git history

---

## Bug Path

Use this flow when fixing broken behavior in an existing endpoint or module.

### 1. Debug the endpoint or behavior

Current note:

- there is no dedicated `debug-endpoint` command yet
- for now, debugging should be done by analyzing the failing behavior against the current code, tests, and docs

Recommended starting point:

- use [`.agent/commands/analyze-card.md`](../../.agent/commands/analyze-card.md) if the bug report is ambiguous or incomplete

Goal:

- identify the real failure
- determine whether the issue is in validation, controller flow, service logic, persistence, or contract handling

### 2. Implement the fix

Current note:

- there is no separate `fix` command yet
- the implementation step should follow the same standards used by endpoint and feature work

Typical expectations:

- keep the fix scoped
- avoid hidden refactors unless necessary
- preserve API contract consistency
- add or update tests where the bug is covered

### 3. Suggest manual tests

Use:

- [`.agent/commands/suggest-manual-tests.md`](../../.agent/commands/suggest-manual-tests.md)

Goal:

- verify the bug is fixed
- verify related edge cases did not regress

### 4. Manual verification

Run the suggested manual checks through Swagger or the relevant local flow.

Focus on:

- original failing case
- adjacent edge cases
- error handling consistency

### 5. Suggest branch and commit

Use:

- [`.agent/commands/suggest-branch-and-commit.md`](../../.agent/commands/suggest-branch-and-commit.md)

Goal:

- keep the fix history clean
- avoid mixing unrelated cleanup into the same commit without calling it out

---

## Current Command Coverage

Currently available commands:

- [`.agent/commands/analyze-card.md`](../../.agent/commands/analyze-card.md)
- [`.agent/commands/create-feature-module.md`](../../.agent/commands/create-feature-module.md)
- [`.agent/commands/create-endpoint.md`](../../.agent/commands/create-endpoint.md)
- [`.agent/commands/suggest-manual-tests.md`](../../.agent/commands/suggest-manual-tests.md)
- [`.agent/commands/suggest-branch-and-commit.md`](../../.agent/commands/suggest-branch-and-commit.md)

Not yet created as dedicated commands:

- `design-dto`
- `debug-endpoint`
- `fix`

For now:

- DTO design is covered inside analysis and endpoint creation
- debugging is handled through focused analysis of the current code and behavior
- fixes should follow the same implementation standards already defined for endpoint work

---

## Recommended Usage

If the task is unclear:

- start with `analyze-card`

If the task clearly requires a new module boundary:

- use `create-feature-module`

If the task is a concrete API addition:

- use `create-endpoint`

If the task is already implemented and you want to validate it:

- use `suggest-manual-tests`

If the task is done and you want to clean up git history:

- use `suggest-branch-and-commit`

---

## Final Note

This workflow should evolve with the project.

If new recurring steps appear often enough, they can later become dedicated commands instead of remaining manual process steps.

Any new command added to `.agent/commands/` must:

- inherit the response language from the active user conversation
- keep technical identifiers in their required exact form when needed
- require explicit user confirmation before modifying repository files
