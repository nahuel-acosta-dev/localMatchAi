# Jira Task Automation

## Purpose

This workflow lets the local agent turn a generated Jira task into a real Jira issue without leaving the terminal.

The command flow is:

1. the agent generates the task content with `.agent/commands/create-jira-task.md`
2. the agent writes a temporary JSON payload in `tmp/`
3. the agent runs the local Jira CLI script
4. Jira returns the created issue key and browse URL

---

## Required Environment Variables

Set these variables in your shell or in `.env.local`.

You can copy `.env.local.example` to `.env.local` and fill in your local Jira credentials:

```bash
cp .env.local.example .env.local
```

Then configure:

```bash
JIRA_BASE_URL=https://your-domain.atlassian.net
JIRA_EMAIL=your-email@example.com
JIRA_API_TOKEN=your-jira-api-token
JIRA_PROJECT_KEY=LM
JIRA_ISSUE_TYPE=Task
```

`JIRA_ISSUE_TYPE` is optional. It defaults to `Task`.

---

## Input Payload

The script expects a JSON file like this:

```json
{
  "summary": "Automatizar la creación de tasks en Jira desde el agent",
  "description": "### Contexto\nSe integró un flujo para generar la task y crearla en Jira desde terminal.\n\n### Alcance\n- [ ] El agent puede preparar el payload\n- [ ] El script crea el issue en Jira",
  "issueType": "Task",
  "projectKey": "LM",
  "targetStatus": "in-progress",
  "labels": ["agent", "jira"]
}
```

Supported optional fields:

- `issueType`
- `projectKey`
- `targetStatus`
- `labels`
- `parentKey`

`targetStatus` accepts `todo`, `in-progress`, or `done`.
After creating the issue, the CLI will try to move it to the requested workflow state if Jira exposes a matching transition.

---

## Command

```bash
yarn jira:create --input tmp/jira-task.json
```

Useful variants:

```bash
yarn jira:create --input tmp/jira-task.json --dry-run
yarn jira:create --input tmp/jira-task.json --project-key LM --issue-type Task
yarn jira:create --input tmp/jira-task.json --target-status done
```

`--dry-run` prints the exact request payload that would be sent to Jira.

---

## Notes

- The script uses Jira Cloud REST API v3.
- The markdown-like description is converted to Atlassian Document Format before sending.
- If `targetStatus` is provided, the script creates the issue first and then applies a Jira transition when one is available.
- Temporary payload files should live under `tmp/` and should not be committed.
