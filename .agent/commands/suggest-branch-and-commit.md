# Suggest Branch and Commit

## Purpose

Suggest a proper branch name and commit message set for work that is already completed.

This command does NOT perform branch creation, staging, commits, or any other write operation.
It only analyzes the completed work and proposes clean, standards-aligned git naming.

---

## Instructions

Given a completed task, analyze the actual work before suggesting anything.

You MUST use:

- `docs/engineering-standarts.md`
- Conventional Commits
- the current repository state
- the relevant changed files, when available

You MAY inspect read-only git context such as:

- changed files
- staged vs unstaged changes
- diff summary
- current branch name

You MUST NOT:

- create branches
- create commits
- stage files
- modify files
- guess missing ticket identifiers

If the work description is not enough and the current repo state is not enough, ask for clarification.

---

## Analysis Steps

### 1. Understand the Work

Analyze what was completed.

Identify:

- the main purpose of the change
- the modules or areas affected
- the primary type of work
- whether the work is cohesive or mixed

Rewrite the work in one short, precise summary.

### 2. Validate Against Project Rules

Validate the suggestion against:

- `docs/engineering-standarts.md`
- Conventional Commits

Respect the actual project rules, not generic git naming advice.

Important distinction:

- branch type and commit type are not always identical
- example:
  - branch: `feature/...`
  - commit: `feat: ...`

### 3. Determine the Change Type

Classify the work primarily as one of:

- `feature`
- `fix`
- `refactor`
- `chore`
- `docs`
- `test`

Then map that classification correctly:

- for branches, prefer the project branch rules from `docs/engineering-standarts.md`
- for commits, use Conventional Commits

If the work mixes multiple concerns, detect it and do not hide it.

### 4. Branch Naming Rules

Use the project rules from `docs/engineering-standarts.md`:

- `feature/<ticket>-<short-description>`
- `fix/<ticket>-<short-description>`
- `refactor/<ticket>-<short-description>`
- `chore/<short-description>`

Rules:

- use kebab-case
- keep it short but meaningful
- reflect the dominant purpose of the work
- do not add unnecessary words
- do not invent ticket values

If a ticket is required by the standard and no ticket is available:

- explicitly say it is missing
- provide a placeholder format such as `<ticket>`
- do not fabricate a ticket number

If the work is only documentation or only tests and the branch convention does not define a dedicated type, suggest the safest project-aligned branch option and explain why.

### 5. Commit Message Rules

Use Conventional Commits:

- `feat:`
- `fix:`
- `refactor:`
- `chore:`
- `docs:`
- `test:`

Rules:

- write in English
- use imperative tone
- keep each commit concise and specific
- describe what changed, not how
- keep commits atomic

### 6. Single vs Multiple Commits

If the work is cohesive, suggest one commit.

If the work contains multiple concerns, suggest a split such as:

- feature + tests
- refactor + docs
- chore + docs

Only suggest multiple commits when the split improves history clarity.

### 7. Detect Problems

If the completed work includes:

- mixed concerns
- too many responsibilities
- unclear scope
- a branch type that does not fit project rules
- missing ticket information for a ticket-required branch

You MUST:

- warn the user
- explain the issue
- suggest a cleaner branch or commit structure

### 8. Output Structure

Always respond with:

1. Summary of the work
2. Suggested branch
3. Suggested commit(s)
4. Notes

### 9. Output Format

Use this format:

## 1. Summary of the work

Short explanation of what was completed.

## 2. Suggested branch

```bash
<branch-name>
```

If a required ticket is missing, use:

```bash
feature/<ticket>-<short-description>
```

and explain that the ticket must be replaced.

## 3. Suggested commit(s)

```bash
<commit-message>
```

or multiple commits if the work should be split.

## 4. Notes

Include:

- warnings
- missing ticket or scope issues
- commit split recommendations
- standards conflicts, if any

---

## Final Rules

- Do not execute git commands that change state
- Do not invent missing ticket identifiers
- Do not hide messy work behind vague commit messages
- Prefer clean, professional, reviewable history
- If the work is messy, help the user split it clearly
