import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  buildDescriptionAdf,
  buildIssuePayload,
  findTransitionForTargetStatus,
  findIssueTypeReference,
  loadOptionalEnvFiles,
  parseCliArgs,
  parseEnvFile,
  resolveTargetStatusBucket,
  runCli,
} from './create-jira-issue';

describe('create-jira-issue', () => {
  it('builds Jira ADF from headings, paragraphs, and bullet lists', () => {
    const description = `### Contexto
Se cerró la automatización del flujo.

### Criterios de aceptación
- [ ] La task se genera desde el command
- [ ] La task se crea en Jira`;

    expect(buildDescriptionAdf(description)).toEqual({
      version: 1,
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 3 },
          content: [{ type: 'text', text: 'Contexto' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Se cerró la automatización del flujo.' }],
        },
        {
          type: 'heading',
          attrs: { level: 3 },
          content: [{ type: 'text', text: 'Criterios de aceptación' }],
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: '[ ] La task se genera desde el command' }],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: '[ ] La task se crea en Jira' }],
                },
              ],
            },
          ],
        },
      ],
    });
  });

  it('builds the create-issue payload with optional fields', () => {
    expect(
      buildIssuePayload(
        {
          summary: 'Automatizar creación de tasks en Jira',
          description: '### Contexto\nEl agent ahora puede crear tareas.',
          labels: ['agent', 'jira'],
          parentKey: 'LM-10',
        },
        {
          projectKey: 'LM',
          issueType: { name: 'Task' },
        },
      ),
    ).toMatchObject({
      fields: {
        project: { key: 'LM' },
        summary: 'Automatizar creación de tasks en Jira',
        issuetype: { name: 'Task' },
        labels: ['agent', 'jira'],
        parent: { key: 'LM-10' },
      },
    });
  });

  it('parses optional env files without overriding quoting', () => {
    expect(
      parseEnvFile(
        `# Jira config
JIRA_BASE_URL=https://example.atlassian.net
JIRA_EMAIL="nahuel@example.com"
JIRA_PROJECT_KEY=LM # inline comment`,
      ),
    ).toEqual({
      JIRA_BASE_URL: 'https://example.atlassian.net',
      JIRA_EMAIL: 'nahuel@example.com',
      JIRA_PROJECT_KEY: 'LM',
    });
  });

  it('normalizes supported target status values', () => {
    expect(resolveTargetStatusBucket('todo')).toBe('todo');
    expect(resolveTargetStatusBucket('in progress')).toBe('in-progress');
    expect(resolveTargetStatusBucket('done')).toBe('done');
  });

  it('parses target status from CLI arguments', () => {
    expect(
      parseCliArgs([
        '--input',
        'tmp/jira-cli-test-input.json',
        '--target-status',
        'done',
      ]),
    ).toMatchObject({
      inputPath: 'tmp/jira-cli-test-input.json',
      targetStatus: 'done',
    });
  });

  it('finds a transition by target status category', () => {
    expect(
      findTransitionForTargetStatus(
        [
          {
            id: '11',
            name: 'Start progress',
            to: {
              name: 'En progreso',
              statusCategory: {
                key: 'indeterminate',
              },
            },
          },
          {
            id: '12',
            name: 'Close issue',
            to: {
              name: 'Done',
              statusCategory: {
                key: 'done',
              },
            },
          },
        ],
        'in-progress',
      ),
    ).toMatchObject({
      id: '11',
    });
  });

  it('loads Jira env vars from .env.local only', () => {
    const originalEnv = {
      ...process.env,
    };

    mkdirSync(join(process.cwd(), 'tmp'), { recursive: true });
    const tempDir = mkdtempSync(join(process.cwd(), 'tmp', 'jira-env-loader-'));

    writeFileSync(
      join(tempDir, '.env'),
      `JIRA_BASE_URL=https://ignored.atlassian.net
JIRA_EMAIL=ignored@example.com
JIRA_API_TOKEN=ignored-token
JIRA_PROJECT_KEY=IGNORED
JIRA_ISSUE_TYPE=Ignored`,
    );

    writeFileSync(
      join(tempDir, '.env.local'),
      `JIRA_BASE_URL=https://local.atlassian.net
JIRA_EMAIL=local@example.com
JIRA_API_TOKEN=local-token
JIRA_PROJECT_KEY=LOCAL
JIRA_ISSUE_TYPE=Tarea`,
    );

    delete process.env.JIRA_BASE_URL;
    delete process.env.JIRA_EMAIL;
    delete process.env.JIRA_API_TOKEN;
    delete process.env.JIRA_PROJECT_KEY;
    delete process.env.JIRA_ISSUE_TYPE;

    loadOptionalEnvFiles(tempDir);

    expect(process.env.JIRA_BASE_URL).toBe('https://local.atlassian.net');
    expect(process.env.JIRA_EMAIL).toBe('local@example.com');
    expect(process.env.JIRA_API_TOKEN).toBe('local-token');
    expect(process.env.JIRA_PROJECT_KEY).toBe('LOCAL');
    expect(process.env.JIRA_ISSUE_TYPE).toBe('Tarea');

    rmSync(tempDir, { recursive: true, force: true });
    process.env = originalEnv;
  });

  it('matches an issue type by localized or untranslated name', () => {
    const issueTypes = [
      {
        id: '10007',
        name: 'Tarea',
        untranslatedName: 'Task',
      },
      {
        id: '10008',
        name: 'Historia',
        untranslatedName: 'Story',
      },
    ];

    expect(findIssueTypeReference(issueTypes, 'Tarea')).toMatchObject({
      id: '10007',
    });
    expect(findIssueTypeReference(issueTypes, 'Task')).toMatchObject({
      id: '10007',
    });
  });

  it('prefers env issue type and project key over the input payload', async () => {
    const originalEnv = {
      ...process.env,
    };
    const tempInputPath = join(process.cwd(), 'tmp', 'jira-cli-test-input.json');
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);

    mkdirSync(join(process.cwd(), 'tmp'), { recursive: true });
    writeFileSync(
      tempInputPath,
      JSON.stringify({
        summary: 'Test',
        description: '### Contexto\nPayload temporal.',
        issueType: 'Task',
        projectKey: 'OLD',
      }),
    );

    process.env.JIRA_BASE_URL = 'https://example.atlassian.net';
    process.env.JIRA_EMAIL = 'nahuel@example.com';
    process.env.JIRA_API_TOKEN = 'token';
    process.env.JIRA_PROJECT_KEY = 'LMAI';
    process.env.JIRA_ISSUE_TYPE = 'Tarea';

    await runCli([
      '--input',
      tempInputPath,
      '--dry-run',
    ]);

    expect(logSpy).toHaveBeenCalledWith(
      expect.stringContaining('"key": "LMAI"'),
    );
    expect(logSpy).toHaveBeenCalledWith(
      expect.stringContaining('"name": "Tarea"'),
    );

    logSpy.mockRestore();
    rmSync(tempInputPath, { force: true });
    process.env = originalEnv;
  });

  it('accepts issue type ids directly in the payload builder', () => {
    expect(
      buildIssuePayload(
        {
          summary: 'Test',
          description: '### Contexto\nPayload temporal.',
        },
        {
          projectKey: 'LMAI',
          issueType: { id: '10007' },
        },
      ),
    ).toMatchObject({
      fields: {
        project: { key: 'LMAI' },
        issuetype: { id: '10007' },
      },
    });
  });
});
