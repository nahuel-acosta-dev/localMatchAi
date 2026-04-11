# Create Jira Task

## Purpose

Generate a complete Jira-ready task based on work already done in the current conversation and, when useful, the current repository state.

This command exists for cases where work was discovered and implemented without a prior ticket, but still needs to be documented afterward as a proper Jira task.

The output must be in Spanish and should be ready to paste into Jira with minimal or no editing.

By default, this command only prepares the task content.

If the user explicitly asks to create the issue in Jira and the local automation is configured, this command MUST:

- generate the task content first
- create the temporary payload file under `tmp/`
- execute `yarn jira:create --input <temp-file>`
- return the created Jira key and browse URL

If Jira automation is not configured or fails, the command must still return the generated task draft and clearly explain why the Jira creation step could not be completed.

---

## Supported Modes

This command supports these modes:

### A. Draft Mode

Default mode.

Use this when the user wants:

- the Jira-ready task content
- a task to copy manually
- no side effects in Jira

### B. Create in Jira Mode

Use this only when the user explicitly asks to create, send, publish, or push the task to Jira.

Examples:

- `créala en Jira`
- `mandala directo a Jira`
- `créala en Jira y mandala a in progress`
- `créala en Jira y dejala en done`
- `create-jira-task y súbela`
- `genera la task y créala`

### 1. Last Task Mode

Generate a task only for the last completed piece of work in the current conversation.

This should be the default mode when the user says things such as:

- `sobre lo último que hicimos`
- `última tarea`
- `last-task`
- or gives no clear scope

### 2. Full Context Mode

Analyze the whole conversation and generate one task from the dominant completed work.

Use this only when:

- the conversation is clearly about one cohesive task
- or the user explicitly asks for full context

### 3. Scoped Mode

Generate a task only for a specific part of the work when the user provides a clear hint, such as:

- `crea la task del endpoint de health`
- `crea la task de los commands`
- `haz la task sobre la documentación`

---

## Inputs

The user may provide:

- nothing
- a hint such as `sobre lo último que hicimos`
- an explicit mode such as `last-task`
- a scoped request pointing to one completed work item

---

## Required Context

Before generating the task, you MUST use:

- the current conversation context
- the current repository state, when useful to disambiguate what was actually changed
- relevant project docs when they clarify terminology or scope, such as:
  - `.agent/.agent.md`
  - `docs/architecture.md`
  - `docs/decisions.md`
  - `docs/api/api-standards.md`
  - `docs/workflows/jira-task-automation.md` when Jira creation is requested

Always prefer actual completed work over assumptions.

Do not invent work that was discussed but never actually done.

Do not confuse planned work with completed work.

---

## Step 1 - Determine the Scope

Decide whether the task should represent:

- the last completed task
- the dominant completed task in the whole conversation
- a user-scoped subset of the work

Rules:

- if the conversation contains several unrelated completed tasks, do not merge them into one Jira task unless the user explicitly asks for that
- if the scope is unclear, default to Last Task Mode
- if the last completed work is too small and clearly part of a larger cohesive task, you may group it with that task, but you must say so explicitly

---

## Step 2 - Extract the Actual Work

From the conversation and, when useful, the repository state, extract:

- what was built, fixed, or changed
- why it was done
- which module, feature, or area was affected
- which technical decisions mattered
- which constraints, assumptions, or standards shaped the work

Ignore conversation noise.

Focus only on real completed work.

If the evidence is too weak to produce a reliable task, say so explicitly.

---

## Step 3 - Identify the Task Boundary

Before writing the task, determine whether the completed work represents:

- one cohesive task
- several related subtasks that belong together
- several unrelated tasks that should not be merged

If there are multiple unrelated tasks:

- do not merge them silently
- either focus on the last completed one
- or tell the user that the work should become separate Jira tasks

This command should optimize for clean backlog quality, not just convenience.

---

## Step 4 - Classify the Task Type

Classify the work using the most accurate label:

- Feature
- Bugfix
- Refactor
- Chore
- Tech Improvement
- Docs
- Testing

If the work mixes types, choose the dominant one and mention the secondary aspects in the description.

Do not force a false classification just to keep things simple.

---

## Step 5 - Generate the Title

Create a concise and clear title in Spanish.

Rules:

- specific and meaningful
- outcome-oriented
- no vague wording
- no filler such as `hacer`, `mejorar cosas`, or `ajustes varios`
- reflect what was accomplished, not the internal implementation process

Good examples:

- `Implementación del endpoint GET /health con contrato API estandarizado`
- `Definición del set inicial de comandos de trabajo para el backend`
- `Documentación de arquitectura y decisiones técnicas del backend`

---

## Step 6 - Generate the Description

Write a structured description in Spanish.

Use this structure:

### Contexto

Explain:

- qué se hizo
- por qué fue necesario
- qué problema, necesidad o mejora resolvió

### Alcance

State:

- qué incluye
- qué no incluye, if relevant

### Detalle técnico

Include only relevant technical details, such as:

- módulos o áreas afectadas
- endpoints, DTOs, validaciones, tests, Swagger, logging, docs, comandos, etc.
- decisiones importantes tomadas
- restricciones o contratos respetados

Do not turn this into a file-by-file changelog.

### Criterios de aceptación

Write clear, testable acceptance criteria.

They should reflect completed behavior or expected visible outcomes, for example:

- `[ ] El endpoint responde con el contrato API esperado`
- `[ ] La validación HTTP funciona según DTOs y ValidationPipe`
- `[ ] Swagger documenta correctamente el contrato`
- `[ ] La solución respeta los estándares definidos del proyecto`

### Notas

Optional.

Use only when relevant for:

- riesgos o límites del alcance
- decisiones pendientes
- follow-up work that was explicitly left out

---

## Step 7 - Quality Check

Before producing the final task, ensure:

- no invented features
- no missing key outcome
- no mixing of unrelated work unless explicitly requested
- terminology consistent with the project
- Spanish wording is professional and clear
- acceptance criteria are concrete and testable

If the scope is still questionable, say so in a short note.

## Step 8 - Optional Jira Creation

If and only if the user explicitly requested Jira creation:

1. Validate that the local automation is available:
   - `package.json` includes `jira:create`
   - the script exists
   - the required environment variables are present, or the payload includes the missing project key
2. Generate the task first using this command's output structure.
3. Build a temporary JSON payload under `tmp/`, for example `tmp/jira-task.json`, with:
   - `summary`
   - `description`
   - `issueType`
   - `projectKey` when needed
   - optional `targetStatus` when the user explicitly asked for `todo`, `in progress`, or `done`
   - optional `labels` or `parentKey` if the user explicitly provided them
4. Execute:

```bash
yarn jira:create --input tmp/jira-task.json
```

If a Jira state was explicitly requested, execute:

```bash
yarn jira:create --input tmp/jira-task.json --target-status <todo|in-progress|done>
```

5. If the creation succeeds, include:
   - Jira issue key
   - browse URL
6. If the creation fails:
   - explain the reason briefly
   - still return the generated draft so the work is not lost

Do not silently skip the Jira creation step when it was explicitly requested.

---

## Output Structure

Always respond with:

When Jira creation was requested and succeeded, prepend:

## Resultado Jira

- **Issue key:** `<KEY>`
- **URL:** `<BROWSE_URL>`

Then continue with the normal task output.

## Título

<título de la task>

## Tipo sugerido

<Feature | Bugfix | Refactor | Chore | Tech Improvement | Docs | Testing>

## Descripción

### Contexto

...

### Alcance

...

### Detalle técnico

...

### Criterios de aceptación

- [ ] ...
- [ ] ...

### Notas

...

If `Notas` is not needed, omit that section.

---

## Restrictions

- Do not invent work that was not done
- Do not be vague
- Do not merge multiple unrelated tasks unless explicitly asked
- Do not output in English
- Do not confuse implementation details with user-facing task scope
- Do not produce low-value acceptance criteria such as `se hizo correctamente`

---

## Final Rule

This task should be ready to paste into Jira without rewriting.

It must be clear, specific, professional, and faithful to the work actually completed in the current conversation.
