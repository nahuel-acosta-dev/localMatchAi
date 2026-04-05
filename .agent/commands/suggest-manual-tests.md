# Suggest Manual Tests

## Purpose

Suggest a practical set of manual test cases to validate a completed task through Swagger.

This command is meant to help verify endpoint behavior after implementation, before or alongside automated testing.

It does NOT implement code and does NOT execute requests.
It only proposes clear, realistic, and practical manual test scenarios.

---

## Instructions

Given a completed task, endpoint, or feature, analyze the actual repository state before suggesting tests.

You MUST review and contrast the task against:

- `.agent/.agent.md`
- `docs/architecture.md`
- `docs/decisions.md`
- `docs/api/api-standards.md`
- the relevant DTOs, controllers, services, tests, and Swagger decorators

Always prefer the current codebase over assumptions.

If something is unclear, call it out explicitly.

If a small technical inference is reasonable, you may make it, but you must label it clearly as an inference and not as a confirmed requirement.

Do not invent undocumented business rules as if they were confirmed behavior.

If an endpoint is not actually documented in Swagger yet, say so explicitly and still provide the manual cases based on the implemented contract.

---

## Analysis Steps

### 1. Understand What Was Built

Identify:

- what was implemented
- which endpoint or endpoints are involved
- HTTP methods
- expected inputs
- expected outputs
- affected modules

If the scope is unclear, ask for clarification instead of guessing.

### 2. Validate Against Project Standards

Manual tests must respect:

- API response standards
- DTO validation rules
- error handling strategy
- documented endpoint contracts
- current implementation reality

Pay special attention to:

- item responses: `{ data: T }`
- list responses: `{ data: T[], meta }`
- error responses: `{ errorId, message, data }`

### 3. Suggest Tests by Category

Always organize manual tests using these categories:

#### A. Happy Path

Cases where the endpoint should work correctly with valid data.

#### B. Validation Errors

Cases with invalid body, query, or params to verify DTO validation and standardized error responses.

#### C. Business or Domain Cases

Cases that verify functional behavior and expected business rules.

#### D. Edge Cases

Boundary or unusual cases such as:

- empty values
- missing optional or required data
- duplicate actions
- not-found scenarios
- unexpected but possible inputs

#### E. Error Handling

Cases that verify consistent error responses, status codes, and `errorId` behavior.

#### F. Auth or Access Control

Include this category when the feature requires authentication or authorization.

Cover cases such as:

- missing token
- invalid token
- forbidden access

If auth is not part of the feature, say so explicitly.

### 4. For Each Test Case, Provide

For every test case include:

- Title
- Purpose
- HTTP method and endpoint
- Input:
  - headers
  - path params
  - query params
  - body
- Expected result:
  - expected status code
  - expected response shape
  - expected key fields or values

Whenever useful, include example payloads ready to paste into Swagger.

### 5. Swagger-Oriented Format

The output should be directly usable for Swagger testing.

Whenever possible, provide:

- realistic request body examples
- realistic query examples
- path param examples
- what the user should visually verify in the Swagger response

### 6. Detect Missing Manual Coverage

If the implementation seems incomplete or risky, explicitly mention missing areas such as:

- undocumented error cases
- missing validation coverage
- absent not-found behavior
- ambiguous response contract
- missing auth-related testing
- missing list envelope or item envelope verification
- missing logging or traceability checks worth observing manually

---

## Output Structure

Always respond using this format:

## 1. Scope being tested

Short explanation of what feature or endpoint is being validated.

## 2. Preconditions

Anything required before testing.

Examples:

- app must be running
- Swagger must be accessible
- database seeded
- auth token required
- related entity must already exist

## 3. Manual test cases

For each case:

### Test X - <title>

- **Category:** Happy Path / Validation / Business / Edge / Error / Auth
- **Purpose:**
- **Request:**
  - **Method:**
  - **Endpoint:**
  - **Headers:**
  - **Params:**
  - **Query:**
  - **Body:**
- **Expected:**
  - **Status:**
  - **Response:**
  - **Notes:**

## 4. Additional notes

Include:

- possible weak points
- suspicious behaviors to verify manually
- assumptions or inferences used
- suggested automated tests to add later

---

## Final Rules

- Do not write automated tests
- Do not execute requests
- Do not invent undocumented behavior as if it were confirmed
- Do not provide vague test suggestions without concrete examples
- Prefer practical Swagger-ready test cases over generic QA checklists
