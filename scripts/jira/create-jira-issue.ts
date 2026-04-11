import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

type JiraTextNode = {
  type: 'text';
  text: string;
};

type JiraHardBreakNode = {
  type: 'hardBreak';
};

type JiraInlineNode = JiraTextNode | JiraHardBreakNode;

type JiraParagraphNode = {
  type: 'paragraph';
  content?: JiraInlineNode[];
};

type JiraHeadingNode = {
  type: 'heading';
  attrs: {
    level: 1 | 2 | 3 | 4 | 5 | 6;
  };
  content: JiraTextNode[];
};

type JiraListItemNode = {
  type: 'listItem';
  content: JiraParagraphNode[];
};

type JiraBulletListNode = {
  type: 'bulletList';
  content: JiraListItemNode[];
};

type JiraDocNode = JiraParagraphNode | JiraHeadingNode | JiraBulletListNode;

type JiraDoc = {
  version: 1;
  type: 'doc';
  content: JiraDocNode[];
};

type JiraIssueInput = {
  summary: string;
  description: string;
  projectKey?: string;
  issueType?: string;
  targetStatus?: string;
  labels?: string[];
  parentKey?: string;
};

type JiraIssuePayload = {
  fields: {
    project: {
      key: string;
    };
    summary: string;
    description: JiraDoc;
    issuetype: JiraIssueTypeReference;
    labels?: string[];
    parent?: {
      key: string;
    };
  };
};

type JiraIssueTypeReference =
  | {
      id: string;
    }
  | {
      name: string;
    };

type CreateIssueOptions = {
  baseUrl: string;
  email: string;
  apiToken: string;
  projectKey: string;
  issueType: string;
  targetStatus?: JiraStatusBucket;
};

type CliOptions = {
  dryRun: boolean;
  inputPath: string;
  issueType?: string;
  projectKey?: string;
  targetStatus?: string;
};

type JiraCreateIssueResponse = {
  id: string;
  key: string;
  self: string;
};

type JiraIssueTypeMetadata = {
  id: string;
  name: string;
  untranslatedName?: string;
};

type JiraCreateMetaProject = {
  key: string;
  issuetypes?: JiraIssueTypeMetadata[];
};

type JiraCreateMetaResponse = {
  projects?: JiraCreateMetaProject[];
};

type JiraErrorResponse = {
  errorMessages?: string[];
  errors?: Record<string, string>;
};

type JiraStatusBucket = 'todo' | 'in-progress' | 'done';

type JiraStatusCategory = {
  key?: string;
  name?: string;
};

type JiraIssueStatus = {
  name?: string;
  statusCategory?: JiraStatusCategory;
};

type JiraIssueTransition = {
  id?: string;
  name?: string;
  to?: JiraIssueStatus;
};

type JiraIssueTransitionsResponse = {
  transitions?: JiraIssueTransition[];
};

type JiraIssueDetailsResponse = {
  fields?: {
    status?: JiraIssueStatus;
  };
};

const DEFAULT_ENV_FILES = ['.env.local'] as const;
const DEFAULT_ISSUE_TYPE = 'Task';
const BULLET_PATTERN = /^[-*]\s+(.*)$/;
const HEADING_PATTERN = /^(#{1,6})\s+(.+)$/;
const TARGET_STATUS_LABELS: Record<JiraStatusBucket, string> = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done',
};
const TARGET_STATUS_CATEGORY_KEYS: Record<JiraStatusBucket, string> = {
  todo: 'new',
  'in-progress': 'indeterminate',
  done: 'done',
};
const TARGET_STATUS_ALIASES: Record<JiraStatusBucket, string[]> = {
  todo: ['todo', 'to do', 'to-do', 'por hacer'],
  'in-progress': ['in progress', 'in-progress', 'doing', 'en progreso', 'en curso'],
  done: ['done', 'hecho', 'completado', 'completed'],
};

export function parseEnvFile(content: string): Record<string, string> {
  const values: Record<string, string> = {};

  for (const rawLine of content.split(/\r?\n/u)) {
    const line = rawLine.trim();

    if (line === '' || line.startsWith('#')) {
      continue;
    }

    const match = rawLine.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/u);

    if (!match) {
      continue;
    }

    const [, key, rawValue] = match;
    let value = rawValue.trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    } else {
      const inlineCommentIndex = value.indexOf(' #');

      if (inlineCommentIndex >= 0) {
        value = value.slice(0, inlineCommentIndex).trimEnd();
      }
    }

    values[key] = value.replace(/\\n/gu, '\n');
  }

  return values;
}

function normalizeLookupValue(value: string): string {
  return value.trim().toLocaleLowerCase();
}

export function resolveTargetStatusBucket(value: string): JiraStatusBucket {
  const normalizedValue = normalizeLookupValue(value);

  for (const [bucket, aliases] of Object.entries(TARGET_STATUS_ALIASES) as Array<
    [JiraStatusBucket, string[]]
  >) {
    if (aliases.some((alias) => normalizeLookupValue(alias) === normalizedValue)) {
      return bucket;
    }
  }

  throw new Error(
    `Invalid target status "${value}". Use one of: todo, in-progress, done.`,
  );
}

export function loadOptionalEnvFiles(baseDir = process.cwd()): void {
  for (const relativePath of DEFAULT_ENV_FILES) {
    const absolutePath = resolve(baseDir, relativePath);

    if (!existsSync(absolutePath)) {
      continue;
    }

    const fileContent = readFileSync(absolutePath, 'utf8');
    const parsedValues = parseEnvFile(fileContent);

    for (const [key, value] of Object.entries(parsedValues)) {
      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isHeadingLine(line: string): boolean {
  return HEADING_PATTERN.test(line.trim());
}

function isBulletLine(line: string): boolean {
  return BULLET_PATTERN.test(line.trim());
}

function createParagraph(lines: string[]): JiraParagraphNode {
  const content: JiraInlineNode[] = [];

  for (const [index, line] of lines.entries()) {
    if (index > 0) {
      content.push({ type: 'hardBreak' });
    }

    content.push({
      type: 'text',
      text: line.trim(),
    });
  }

  return {
    type: 'paragraph',
    content: content.length > 0 ? content : undefined,
  };
}

export function buildDescriptionAdf(markdown: string): JiraDoc {
  const normalizedMarkdown = markdown.replace(/\r\n/gu, '\n').trim();

  if (normalizedMarkdown === '') {
    return {
      version: 1,
      type: 'doc',
      content: [createParagraph(['Sin descripción.'])],
    };
  }

  const lines = normalizedMarkdown.split('\n');
  const content: JiraDocNode[] = [];
  let cursor = 0;

  while (cursor < lines.length) {
    const currentLine = lines[cursor].trimEnd();

    if (currentLine.trim() === '') {
      cursor += 1;
      continue;
    }

    const headingMatch = currentLine.trim().match(HEADING_PATTERN);

    if (headingMatch) {
      const [, headingToken, headingText] = headingMatch;

      content.push({
        type: 'heading',
        attrs: {
          level: headingToken.length as 1 | 2 | 3 | 4 | 5 | 6,
        },
        content: [
          {
            type: 'text',
            text: headingText.trim(),
          },
        ],
      });

      cursor += 1;
      continue;
    }

    if (isBulletLine(currentLine)) {
      const listItems: JiraListItemNode[] = [];

      while (cursor < lines.length && isBulletLine(lines[cursor])) {
        const match = lines[cursor].trim().match(BULLET_PATTERN);
        const listText = match?.[1]?.trim() ?? '';

        if (listText !== '') {
          listItems.push({
            type: 'listItem',
            content: [createParagraph([listText])],
          });
        }

        cursor += 1;
      }

      if (listItems.length > 0) {
        content.push({
          type: 'bulletList',
          content: listItems,
        });
      }

      continue;
    }

    const paragraphLines: string[] = [];

    while (cursor < lines.length) {
      const line = lines[cursor].trimEnd();
      const trimmedLine = line.trim();

      if (trimmedLine === '') {
        cursor += 1;
        break;
      }

      if (paragraphLines.length > 0 && (isHeadingLine(trimmedLine) || isBulletLine(trimmedLine))) {
        break;
      }

      if (
        paragraphLines.length === 0 &&
        (isHeadingLine(trimmedLine) || isBulletLine(trimmedLine))
      ) {
        break;
      }

      paragraphLines.push(line);
      cursor += 1;
    }

    if (paragraphLines.length > 0) {
      content.push(createParagraph(paragraphLines));
    }
  }

  return {
    version: 1,
    type: 'doc',
    content: content.length > 0 ? content : [createParagraph(['Sin descripción.'])],
  };
}

function normalizeNonEmptyString(value: unknown, fieldName: string): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== 'string') {
    throw new Error(`Expected "${fieldName}" to be a string.`);
  }

  const normalizedValue = value.trim();

  if (normalizedValue === '') {
    throw new Error(`Expected "${fieldName}" to be a non-empty string.`);
  }

  return normalizedValue;
}

function normalizeLabels(value: unknown): string[] | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (!Array.isArray(value)) {
    throw new Error('Expected "labels" to be an array of strings.');
  }

  const normalizedLabels = value
    .map((label) => {
      if (typeof label !== 'string') {
        throw new Error('Expected every label to be a string.');
      }

      return label.trim();
    })
    .filter((label) => label !== '');

  return normalizedLabels.length > 0 ? normalizedLabels : undefined;
}

export function readIssueInput(inputPath: string): JiraIssueInput {
  const absolutePath = resolve(process.cwd(), inputPath);
  const rawInput = readFileSync(absolutePath, 'utf8');
  const parsedInput: unknown = JSON.parse(rawInput);

  if (!isRecord(parsedInput)) {
    throw new Error('Expected the input file to contain a JSON object.');
  }

  const summary = normalizeNonEmptyString(parsedInput.summary, 'summary');
  const description = normalizeNonEmptyString(parsedInput.description, 'description');

  if (!summary || !description) {
    throw new Error('The input file must include "summary" and "description".');
  }

  return {
    summary,
    description,
    issueType: normalizeNonEmptyString(parsedInput.issueType, 'issueType'),
    targetStatus: normalizeNonEmptyString(parsedInput.targetStatus, 'targetStatus'),
    labels: normalizeLabels(parsedInput.labels),
    parentKey: normalizeNonEmptyString(parsedInput.parentKey, 'parentKey'),
    projectKey: normalizeNonEmptyString(parsedInput.projectKey, 'projectKey'),
  };
}

export function buildIssuePayload(
  input: JiraIssueInput,
  options: {
    issueType: JiraIssueTypeReference;
    projectKey: string;
  },
): JiraIssuePayload {
  return {
    fields: {
      project: {
        key: options.projectKey,
      },
      summary: input.summary,
      description: buildDescriptionAdf(input.description),
      issuetype: options.issueType,
      ...(input.labels ? { labels: input.labels } : {}),
      ...(input.parentKey
        ? {
            parent: {
              key: input.parentKey,
            },
          }
        : {}),
    },
  };
}

export function parseCliArgs(args: string[]): CliOptions {
  const options: Partial<CliOptions> = {
    dryRun: false,
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    switch (arg) {
      case '--dry-run':
        options.dryRun = true;
        break;
      case '--input':
      case '-i':
        index += 1;
        options.inputPath = args[index];
        break;
      case '--issue-type':
        index += 1;
        options.issueType = args[index];
        break;
      case '--project-key':
        index += 1;
        options.projectKey = args[index];
        break;
      case '--target-status':
      case '--status':
        index += 1;
        options.targetStatus = args[index];
        break;
      case '--help':
      case '-h':
        printUsage();
        process.exit(0);
        break;
      default:
        throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!options.inputPath) {
    throw new Error('Missing required argument: --input <path-to-json>');
  }

  return options as CliOptions;
}

function printUsage(): void {
  console.log(`Usage:
yarn jira:create --input tmp/jira-task.json [--project-key LM] [--issue-type Task] [--target-status done] [--dry-run]

The CLI auto-loads Jira variables from .env.local when present.
Target status accepts: todo, in-progress, done.

Environment variables:
- JIRA_BASE_URL
- JIRA_EMAIL
- JIRA_API_TOKEN
- JIRA_PROJECT_KEY (optional if provided in input or CLI)
- JIRA_ISSUE_TYPE (optional, default: Task)`);
}

function requireEnvValue(value: string | undefined, variableName: string): string {
  if (!value) {
    throw new Error(`Missing Jira configuration: ${variableName}.`);
  }

  return value;
}

function resolveCreateIssueOptions(
  cliOptions: CliOptions,
  input: JiraIssueInput,
): CreateIssueOptions {
  const missingVariables: string[] = [];
  const baseUrl = process.env.JIRA_BASE_URL?.trim();
  const email = process.env.JIRA_EMAIL?.trim();
  const apiToken = process.env.JIRA_API_TOKEN?.trim();

  if (!baseUrl) {
    missingVariables.push('JIRA_BASE_URL');
  }

  if (!email) {
    missingVariables.push('JIRA_EMAIL');
  }

  if (!apiToken) {
    missingVariables.push('JIRA_API_TOKEN');
  }

  if (missingVariables.length > 0) {
    throw new Error(`Missing Jira configuration: ${missingVariables.join(', ')}.`);
  }

  const resolvedBaseUrl = requireEnvValue(baseUrl, 'JIRA_BASE_URL');
  const resolvedEmail = requireEnvValue(email, 'JIRA_EMAIL');
  const resolvedApiToken = requireEnvValue(apiToken, 'JIRA_API_TOKEN');

  const projectKey =
    cliOptions.projectKey ?? process.env.JIRA_PROJECT_KEY?.trim() ?? input.projectKey;

  if (!projectKey) {
    throw new Error(
      'Missing Jira project key. Provide --project-key, "projectKey" in the input file, or JIRA_PROJECT_KEY.',
    );
  }

  const issueType =
    cliOptions.issueType ??
    process.env.JIRA_ISSUE_TYPE?.trim() ??
    input.issueType ??
    DEFAULT_ISSUE_TYPE;
  const targetStatusInput = cliOptions.targetStatus ?? input.targetStatus;

  return {
    apiToken: resolvedApiToken,
    baseUrl: resolvedBaseUrl.replace(/\/+$/u, ''),
    email: resolvedEmail,
    issueType,
    projectKey,
    targetStatus: targetStatusInput ? resolveTargetStatusBucket(targetStatusInput) : undefined,
  };
}

function formatJiraError(status: number, body: unknown): string {
  if (typeof body === 'string' && body.trim() !== '') {
    return `Jira API returned ${status}: ${body}`;
  }

  if (isRecord(body)) {
    const jiraErrorBody = body as JiraErrorResponse;
    const errorMessages = jiraErrorBody.errorMessages ?? [];
    const fieldErrors = Object.entries(jiraErrorBody.errors ?? {}).map(
      ([field, message]) => `${field}: ${message}`,
    );
    const details = [...errorMessages, ...fieldErrors];

    if (details.length > 0) {
      return `Jira API returned ${status}: ${details.join(' | ')}`;
    }
  }

  return `Jira API returned ${status} without a readable error body.`;
}

function createAuthHeaders(options: CreateIssueOptions): Record<string, string> {
  return {
    Authorization: `Basic ${Buffer.from(`${options.email}:${options.apiToken}`).toString(
      'base64',
    )}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
}

async function parseResponseBody(response: Response): Promise<unknown> {
  const rawBody = await response.text();

  if (rawBody === '') {
    return '';
  }

  try {
    return JSON.parse(rawBody) as unknown;
  } catch {
    return rawBody;
  }
}

export function findIssueTypeReference(
  issueTypes: JiraIssueTypeMetadata[],
  requestedIssueType: string,
): JiraIssueTypeMetadata {
  const normalizedRequestedIssueType = normalizeLookupValue(requestedIssueType);

  const matchedIssueType = issueTypes.find((issueType) => {
    const candidates = [issueType.id, issueType.name, issueType.untranslatedName].filter(
      (candidate): candidate is string => candidate !== undefined,
    );

    return candidates.some(
      (candidate) => normalizeLookupValue(candidate) === normalizedRequestedIssueType,
    );
  });

  if (!matchedIssueType) {
    const availableIssueTypes = issueTypes.map((issueType) => issueType.name).join(', ');

    throw new Error(
      `Issue type "${requestedIssueType}" is not valid for this project. Available issue types: ${availableIssueTypes}.`,
    );
  }

  return matchedIssueType;
}

function resolveStatusBucketFromCategory(
  statusCategory: JiraStatusCategory | undefined,
): JiraStatusBucket | undefined {
  const normalizedCategoryKey = statusCategory?.key
    ? normalizeLookupValue(statusCategory.key)
    : undefined;

  switch (normalizedCategoryKey) {
    case TARGET_STATUS_CATEGORY_KEYS.todo:
      return 'todo';
    case TARGET_STATUS_CATEGORY_KEYS['in-progress']:
      return 'in-progress';
    case TARGET_STATUS_CATEGORY_KEYS.done:
      return 'done';
    default:
      return undefined;
  }
}

function resolveStatusBucketFromName(statusName: string | undefined): JiraStatusBucket | undefined {
  if (!statusName) {
    return undefined;
  }

  const normalizedStatusName = normalizeLookupValue(statusName);

  for (const [bucket, aliases] of Object.entries(TARGET_STATUS_ALIASES) as Array<
    [JiraStatusBucket, string[]]
  >) {
    if (aliases.some((alias) => normalizeLookupValue(alias) === normalizedStatusName)) {
      return bucket;
    }
  }

  return undefined;
}

function resolveStatusBucket(status: JiraIssueStatus | undefined): JiraStatusBucket | undefined {
  return (
    resolveStatusBucketFromCategory(status?.statusCategory) ??
    resolveStatusBucketFromName(status?.name)
  );
}

function describeTransition(transition: JiraIssueTransition): string {
  const transitionName = transition.name?.trim() || 'Unnamed transition';
  const targetStatusName = transition.to?.name?.trim() || 'unknown status';

  return `${transitionName} -> ${targetStatusName}`;
}

export function findTransitionForTargetStatus(
  transitions: JiraIssueTransition[],
  targetStatus: JiraStatusBucket,
): JiraIssueTransition | undefined {
  const matchingTransitions = transitions.filter(
    (transition) => resolveStatusBucket(transition.to) === targetStatus,
  );

  if (matchingTransitions.length <= 1) {
    return matchingTransitions[0];
  }

  const preferredAliases = TARGET_STATUS_ALIASES[targetStatus].map((alias) =>
    normalizeLookupValue(alias),
  );
  const directStatusMatches = matchingTransitions.filter((transition) => {
    if (!transition.to?.name) {
      return false;
    }

    return preferredAliases.includes(normalizeLookupValue(transition.to.name));
  });

  if (directStatusMatches.length === 1) {
    return directStatusMatches[0];
  }

  const directTransitionMatches = matchingTransitions.filter((transition) => {
    if (!transition.name) {
      return false;
    }

    return preferredAliases.includes(normalizeLookupValue(transition.name));
  });

  if (directTransitionMatches.length === 1) {
    return directTransitionMatches[0];
  }

  const describedMatches = matchingTransitions.map(describeTransition).join(', ');

  throw new Error(
    `More than one transition can move the issue to ${TARGET_STATUS_LABELS[targetStatus]}. Matching transitions: ${describedMatches}.`,
  );
}

async function fetchCreateMeta(options: CreateIssueOptions): Promise<JiraCreateMetaProject> {
  const createMetaUrl = new URL(`${options.baseUrl}/rest/api/3/issue/createmeta`);
  createMetaUrl.searchParams.set('projectKeys', options.projectKey);

  const response = await fetch(createMetaUrl, {
    method: 'GET',
    headers: createAuthHeaders(options),
  });
  const parsedBody = await parseResponseBody(response);

  if (!response.ok) {
    throw new Error(formatJiraError(response.status, parsedBody));
  }

  if (!isRecord(parsedBody)) {
    throw new Error('Jira createmeta returned an invalid payload.');
  }

  const { projects } = parsedBody as JiraCreateMetaResponse;

  if (!projects || projects.length === 0) {
    throw new Error(`No create metadata found for project "${options.projectKey}".`);
  }

  const project = projects.find((candidate) => candidate.key === options.projectKey) ?? projects[0];

  if (!project) {
    throw new Error(`No create metadata found for project "${options.projectKey}".`);
  }

  return project;
}

async function fetchIssueTransitions(
  issueKey: string,
  options: CreateIssueOptions,
): Promise<JiraIssueTransition[]> {
  const response = await fetch(`${options.baseUrl}/rest/api/3/issue/${issueKey}/transitions`, {
    method: 'GET',
    headers: createAuthHeaders(options),
  });
  const parsedBody = await parseResponseBody(response);

  if (!response.ok) {
    throw new Error(formatJiraError(response.status, parsedBody));
  }

  if (!isRecord(parsedBody)) {
    throw new Error('Jira transitions endpoint returned an invalid payload.');
  }

  const { transitions } = parsedBody as JiraIssueTransitionsResponse;

  return transitions ?? [];
}

async function fetchIssueStatus(
  issueKey: string,
  options: CreateIssueOptions,
): Promise<JiraIssueStatus | undefined> {
  const issueUrl = new URL(`${options.baseUrl}/rest/api/3/issue/${issueKey}`);
  issueUrl.searchParams.set('fields', 'status');

  const response = await fetch(issueUrl, {
    method: 'GET',
    headers: createAuthHeaders(options),
  });
  const parsedBody = await parseResponseBody(response);

  if (!response.ok) {
    throw new Error(formatJiraError(response.status, parsedBody));
  }

  if (!isRecord(parsedBody)) {
    throw new Error('Jira issue details endpoint returned an invalid payload.');
  }

  const issueDetails = parsedBody as JiraIssueDetailsResponse;

  return issueDetails.fields?.status;
}

async function transitionIssue(
  issueKey: string,
  transitionId: string,
  options: CreateIssueOptions,
): Promise<void> {
  const response = await fetch(`${options.baseUrl}/rest/api/3/issue/${issueKey}/transitions`, {
    method: 'POST',
    headers: createAuthHeaders(options),
    body: JSON.stringify({
      transition: {
        id: transitionId,
      },
    }),
  });
  const parsedBody = await parseResponseBody(response);

  if (!response.ok) {
    throw new Error(formatJiraError(response.status, parsedBody));
  }
}

async function resolveIssueTypeReference(
  options: CreateIssueOptions,
): Promise<JiraIssueTypeReference> {
  if (/^\d+$/u.test(options.issueType)) {
    return {
      id: options.issueType,
    };
  }

  const project = await fetchCreateMeta(options);
  const issueTypes = project.issuetypes ?? [];

  if (issueTypes.length === 0) {
    throw new Error(`Project "${options.projectKey}" does not expose issue types in createmeta.`);
  }

  const matchedIssueType = findIssueTypeReference(issueTypes, options.issueType);

  return {
    id: matchedIssueType.id,
  };
}

async function createIssue(
  payload: JiraIssuePayload,
  options: CreateIssueOptions,
): Promise<JiraCreateIssueResponse> {
  const response = await fetch(`${options.baseUrl}/rest/api/3/issue`, {
    method: 'POST',
    headers: createAuthHeaders(options),
    body: JSON.stringify(payload),
  });
  const parsedBody = await parseResponseBody(response);

  if (!response.ok) {
    throw new Error(formatJiraError(response.status, parsedBody));
  }

  if (!isRecord(parsedBody)) {
    throw new Error('Jira API returned an invalid success payload.');
  }

  const id = normalizeNonEmptyString(parsedBody.id, 'id');
  const key = normalizeNonEmptyString(parsedBody.key, 'key');
  const self = normalizeNonEmptyString(parsedBody.self, 'self');

  if (!id || !key || !self) {
    throw new Error('Jira API returned an incomplete success payload.');
  }

  return {
    id,
    key,
    self,
  };
}

async function moveIssueToTargetStatus(
  issueKey: string,
  options: CreateIssueOptions,
): Promise<{
  finalStatusName?: string;
  transitioned: boolean;
}> {
  if (!options.targetStatus) {
    return {
      transitioned: false,
    };
  }

  const availableTransitions = await fetchIssueTransitions(issueKey, options);
  const matchingTransition = findTransitionForTargetStatus(
    availableTransitions,
    options.targetStatus,
  );

  if (!matchingTransition) {
    const currentStatus = await fetchIssueStatus(issueKey, options);

    if (resolveStatusBucket(currentStatus) === options.targetStatus) {
      return {
        finalStatusName: currentStatus?.name,
        transitioned: false,
      };
    }

    const describedTransitions =
      availableTransitions.length > 0
        ? availableTransitions.map(describeTransition).join(', ')
        : 'none';

    throw new Error(
      `No transition is available to move the issue to ${TARGET_STATUS_LABELS[options.targetStatus]}. Available transitions: ${describedTransitions}.`,
    );
  }

  const transitionId = normalizeNonEmptyString(matchingTransition.id, 'transition.id');

  if (!transitionId) {
    throw new Error('The selected Jira transition is missing an id.');
  }

  await transitionIssue(issueKey, transitionId, options);

  const currentStatus = await fetchIssueStatus(issueKey, options);

  return {
    finalStatusName: currentStatus?.name,
    transitioned: true,
  };
}

export async function runCli(args: string[]): Promise<void> {
  loadOptionalEnvFiles();

  const cliOptions = parseCliArgs(args);
  const input = readIssueInput(cliOptions.inputPath);
  const requestOptions = resolveCreateIssueOptions(cliOptions, input);
  const issueTypeReference = cliOptions.dryRun
    ? /^\d+$/u.test(requestOptions.issueType)
      ? { id: requestOptions.issueType }
      : { name: requestOptions.issueType }
    : await resolveIssueTypeReference(requestOptions);
  const payload = buildIssuePayload(input, {
    issueType: issueTypeReference,
    projectKey: requestOptions.projectKey,
  });

  if (cliOptions.dryRun) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const createdIssue = await createIssue(payload, requestOptions);
  const browseUrl = `${requestOptions.baseUrl}/browse/${createdIssue.key}`;
  let targetStatusResult:
    | {
        finalStatusName?: string;
        transitioned: boolean;
      }
    | undefined;

  if (requestOptions.targetStatus) {
    try {
      targetStatusResult = await moveIssueToTargetStatus(createdIssue.key, requestOptions);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown Jira transition error.';

      throw new Error(
        `Created Jira issue: ${createdIssue.key}. Browse URL: ${browseUrl}. ${message}`,
      );
    }
  }

  console.log(`Created Jira issue: ${createdIssue.key}`);
  console.log(`Browse URL: ${browseUrl}`);

  if (requestOptions.targetStatus) {
    const fallbackLabel = TARGET_STATUS_LABELS[requestOptions.targetStatus];

    if (targetStatusResult?.transitioned) {
      console.log(
        `Moved Jira issue to: ${targetStatusResult.finalStatusName ?? fallbackLabel}`,
      );
    } else {
      console.log(
        `Jira issue already in: ${targetStatusResult?.finalStatusName ?? fallbackLabel}`,
      );
    }
  }
}

if (require.main === module) {
  void runCli(process.argv.slice(2)).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'Unknown Jira CLI error.';

    console.error(message);
    process.exit(1);
  });
}
