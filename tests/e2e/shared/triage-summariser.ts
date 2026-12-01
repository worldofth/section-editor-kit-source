// pwtrace pinned to ^0.3.0 in package.json. If a major-version upgrade lands,
// re-run triage-summariser.test.ts against the committed fixture; a schema
// drift will surface as a failing assertion before it reaches the runtime path.

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

// ─── Contract Interface ───────────────────────────────────────────────────────
// The seven-section report shape is pinned by spec.md (Data Models) and
// .frameworks/praxis/routes/run-e2e/SKILL.md (Triage Summariser Report Shape).
// If pwtrace's JSON output uses different field names, adapt inside summarise()
// — do NOT change this interface to match pwtrace.

export interface TriageReport {
  header: {
    project: string;
    spec: string;
    test_title: string;
    status: 'passed' | 'failed' | 'skipped' | 'timedOut';
    duration_ms: number;
    retry_count: number;
  };
  failed_step: {
    action: string;
    selector: string;
    error_message: string;
    stack_trace_pointer: string;
  } | null;
  recent_actions: Array<{ action: string; selector: string; duration_ms: number }>;
  console: Array<{ type: 'error' | 'warning'; message: string; timestamp_offset_ms: number }>;
  network: Array<{ method: string; url: string; status: number; response_body_snippet: string }>;
  screenshots: Array<{ moment: 'last-pass' | 'failure'; path: string } | { moment: 'last-pass' | 'failure'; base64: string }>;
  dom_snippet: string;
}

// ─── Internal pwtrace JSON shapes ────────────────────────────────────────────
// These match pwtrace@0.3.0's --format json output. They are implementation
// details — consumers see TriageReport, not these.

interface PwtraceShowAction {
  step: number;
  status: string;
  method: string;
  target: string;
  duration_ms: number;
  step_title: string | null;
  nesting_depth: number;
  source: { file: string; line: number; column: number } | null;
  error: string | null;
}

interface PwtraceShowResult {
  duration_ms: number;
  result: string;
  actions: PwtraceShowAction[];
}

interface PwtraceStepResult {
  step: number;
  method: string;
  status: string;
  duration_ms: number;
  step_title: string | null;
  source: { file: string; line: number; column: number } | null;
  params: {
    url: string | null;
    selector: string | null;
    expression: string | null;
  };
  error: string | null;
  console_errors: string[];
  screenshot: string | null;
}

interface PwtraceConsoleEntry {
  level: string;
  time_ms: number;
  text: string;
}

interface PwtraceNetworkEntry {
  method: string;
  url: string;
  status: number;
  duration_ms: number;
  mime_type: string;
  request_headers: Record<string, string>;
  response_headers: Record<string, string>;
}

interface PwtraceScreenshotEntry {
  index: number;
  timestamp: number;
  position: string;
  relativeToStart: number;
  relativeToEnd: number;
  sizeKB: number;
  dimensions: { width: number; height: number };
}

interface PwtraceScreenshotListResult {
  step: number;
  method: string;
  startTime: number;
  endTime: number;
  duration: number;
  screenshots: PwtraceScreenshotEntry[];
}

// ─── Trace zip metadata extraction ───────────────────────────────────────────
// Reads test title and spec path from the trace.trace zip entry using unzip -p.
// pwtrace does not expose project/spec/test_title/retry_count in its CLI JSON,
// so we parse the raw trace events for that metadata.

interface TraceMetadata {
  test_title: string;
  spec: string;
}

async function extractMetadataFromZip(tracePath: string): Promise<TraceMetadata> {
  let content: string;
  try {
    // Use execFile with unzip to extract trace.trace from the zip.
    // -p: pipe to stdout. Arguments are positional — no shell metacharacter risk.
    const { stdout } = await execFileAsync(
      'unzip',
      ['-p', tracePath, 'trace.trace'],
      { maxBuffer: 32 * 1024 * 1024 },
    );
    content = stdout;
  } catch {
    return { test_title: '', spec: '' };
  }

  const lines = content.split('\n').filter((l) => l.trim());
  let test_title = '';
  let spec = '';

  for (const line of lines) {
    try {
      const event = JSON.parse(line) as Record<string, unknown>;

      // context-options in the library trace contains "title": "spec.ts:3 › test title"
      if (
        event['type'] === 'context-options' &&
        typeof event['title'] === 'string'
      ) {
        const raw = event['title'] as string;
        // The separator is ' › ' (U+203A) or ' > '
        const arrowIdx = raw.indexOf(' \u203a ');
        const gtIdx = raw.indexOf(' > ');
        const sepIdx = arrowIdx >= 0 ? arrowIdx : gtIdx;
        if (sepIdx >= 0) {
          const specPart = raw.slice(0, sepIdx).trim();
          test_title = raw.slice(sepIdx + 3).trim();
          spec = specPart;
        } else {
          spec = raw;
        }
      }

      // Fallback: pick spec path from the first stack frame of a before event
      if (!spec && event['type'] === 'before') {
        const stack = event['stack'];
        if (
          Array.isArray(stack) &&
          stack.length > 0 &&
          typeof (stack[0] as Record<string, unknown>)['file'] === 'string'
        ) {
          spec = (stack[0] as Record<string, unknown>)['file'] as string;
        }
      }
    } catch {
      // skip unparseable lines
    }
  }

  return { test_title, spec };
}

// ─── pwtrace invocation helper ────────────────────────────────────────────────
// Subprocess discipline (non-negotiable):
//   1. execFile only — no exec, no execSync with shell, no spawn({shell:true}).
//   2. Args are always an array — never concatenated with tracePath or other
//      user-supplied values. tracePath is passed as a positional element.
//   3. maxBuffer set to 32 MB to accommodate verbose trace JSON dumps.

async function runPwtrace(args: string[]): Promise<string> {
  const { stdout } = await execFileAsync(
    'npx',
    ['--no', 'pwtrace', ...args],
    { maxBuffer: 32 * 1024 * 1024 },
  );
  return stdout;
}

// ─── DOM snippet serialiser ───────────────────────────────────────────────────
// pwtrace dom --format json returns { elements: [...] } (HTML tree array).
// We serialise to a compact JSON string, capped at ~200 lines worth.

function serialiseElements(elements: unknown): string {
  if (elements === null || elements === undefined) return '';
  if (typeof elements === 'string') return elements;
  // Cap at 200 lines (matching the contract text in spec.md / SKILL.md
  // "trimmed to ~200 lines"). Splitting on '\n' and slicing by line count
  // is structurally honest — the prior heuristic of `slice(0, 200 * 80)`
  // capped by character count and could yield few lines under long-line
  // DOM serialisations or many hundreds under short-line DOM serialisations.
  const serialised = JSON.stringify(elements, null, 2);
  const lines = serialised.split('\n');
  return lines.slice(0, 200).join('\n');
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function summarise(tracePath: string): Promise<TriageReport> {
  // Phase A — three independent invocations run in parallel:
  //   pwtrace show    → action table (gives us failed step number)
  //   pwtrace console → console errors + warnings
  //   pwtrace network → network requests
  //   trace.trace zip extraction → test_title, spec

  const [showRaw, consoleRaw, networkRaw, metadata] = await Promise.all([
    runPwtrace(['show', '--format', 'json', tracePath]),
    runPwtrace(['console', '--format', 'json', '--level', 'warning', tracePath]),
    runPwtrace(['network', '--format', 'json', tracePath]),
    extractMetadataFromZip(tracePath),
  ]);

  // ── Parse show result ──────────────────────────────────────────────────────
  let showResult: PwtraceShowResult;
  try {
    showResult = JSON.parse(showRaw) as PwtraceShowResult;
  } catch {
    showResult = { duration_ms: 0, result: 'FAILED', actions: [] };
  }

  const allActions = showResult.actions ?? [];
  const failedActionEntry = allActions.find((a) => a.status === 'failed');
  const failedStepNumber: number | null = failedActionEntry?.step ?? null;

  // ── Parse console result ───────────────────────────────────────────────────
  // pwtrace console --format json returns [] or an array of entries.
  let consoleEntries: PwtraceConsoleEntry[] = [];
  const consoleTrimmed = consoleRaw.trim();
  if (consoleTrimmed && consoleTrimmed !== 'No console messages found') {
    try {
      const parsed = JSON.parse(consoleTrimmed) as unknown;
      if (Array.isArray(parsed)) {
        consoleEntries = parsed as PwtraceConsoleEntry[];
      }
    } catch {
      consoleEntries = [];
    }
  }

  // ── Parse network result ───────────────────────────────────────────────────
  // pwtrace network --format json outputs a JSON array OR a plain-text message.
  let networkEntries: PwtraceNetworkEntry[] = [];
  const networkTrimmed = networkRaw.trim();
  if (
    networkTrimmed &&
    !networkTrimmed.startsWith('No network') &&
    !networkTrimmed.startsWith('No failed')
  ) {
    try {
      const parsed = JSON.parse(networkTrimmed) as unknown;
      if (Array.isArray(parsed)) {
        networkEntries = parsed as PwtraceNetworkEntry[];
      }
    } catch {
      networkEntries = [];
    }
  }

  // ── Phase B — sequential on failedStepNumber: step detail, dom, screenshots ──
  let stepResult: PwtraceStepResult | null = null;
  let domSnippet = '';
  let screenshotList: PwtraceScreenshotEntry[] = [];

  if (failedStepNumber !== null) {
    const stepStr = String(failedStepNumber);

    const [stepRaw, domRaw, screenshotListRaw] = await Promise.all([
      runPwtrace(['step', '--format', 'json', tracePath, stepStr]),
      runPwtrace(['dom', '--format', 'json', '--step', stepStr, tracePath]),
      runPwtrace(['screenshot', '--step', stepStr, '--list', '--format', 'json', tracePath]),
    ]);

    // Parse step detail
    try {
      stepResult = JSON.parse(stepRaw) as PwtraceStepResult;
    } catch {
      stepResult = null;
    }

    // Parse dom result
    try {
      const domResult = JSON.parse(domRaw) as { elements?: unknown };
      domSnippet = serialiseElements(domResult.elements ?? null);
    } catch {
      domSnippet = '';
    }

    // Parse screenshot list
    try {
      const screenshotData = JSON.parse(screenshotListRaw) as PwtraceScreenshotListResult;
      screenshotList = screenshotData.screenshots ?? [];
    } catch {
      screenshotList = [];
    }
  }

  // ── Compose header ────────────────────────────────────────────────────────
  const rawResult = showResult.result ?? 'FAILED';
  const statusMap: Record<string, TriageReport['header']['status']> = {
    FAILED: 'failed',
    PASSED: 'passed',
    SKIPPED: 'skipped',
    TIMEDOUT: 'timedOut',
  };
  const status: TriageReport['header']['status'] =
    statusMap[rawResult.toUpperCase()] ?? 'failed';

  const header: TriageReport['header'] = {
    // project and retry_count are not extractable from the trace by pwtrace;
    // they default to empty string / 0. The route caller may enrich these from
    // the Playwright reporter output if needed.
    project: '',
    spec: metadata.spec,
    test_title: metadata.test_title,
    status,
    duration_ms: showResult.duration_ms ?? 0,
    retry_count: 0,
  };

  // ── Compose failed_step ───────────────────────────────────────────────────
  let failed_step: TriageReport['failed_step'] = null;
  if (stepResult !== null && status !== 'passed') {
    const sourceLocation = stepResult.source;
    const stackPointer = sourceLocation
      ? `${sourceLocation.file}:${sourceLocation.line}`
      : '';

    failed_step = {
      action: stepResult.method ?? '',
      selector: stepResult.params?.selector ?? '',
      error_message: stepResult.error ?? '',
      stack_trace_pointer: stackPointer,
    };
  }

  // ── Compose recent_actions (last 5 actions recorded before the failing step) ──
  // For a passing trace, recent_actions is the last 5 actions overall.
  const actionsBeforeFailure =
    failedStepNumber !== null
      ? allActions.filter((a) => a.step < failedStepNumber)
      : allActions;

  const recent_actions: TriageReport['recent_actions'] = actionsBeforeFailure
    .slice(-5)
    .map((a) => ({
      action: a.method ?? '',
      selector: a.target ?? '',
      duration_ms: a.duration_ms ?? 0,
    }));

  // ── Compose console section ────────────────────────────────────────────────
  // Contract type values: 'error' | 'warning'.
  // pwtrace console --level warning returns entries with level: 'error' | 'warning'.
  const consoleSection: TriageReport['console'] = consoleEntries
    .filter((e) => e.level === 'error' || e.level === 'warning')
    .map((e) => ({
      type: (e.level === 'error' ? 'error' : 'warning') as 'error' | 'warning',
      message: e.text ?? '',
      timestamp_offset_ms: e.time_ms ?? 0,
    }));

  // ── Compose network section ───────────────────────────────────────────────
  // Contract fields: method, url, status, response_body_snippet.
  // pwtrace network JSON does not include response body content inline; the
  // body is stored as a SHA1 resource entry in the zip. response_body_snippet
  // defaults to '' unless pwtrace exposes it in a future release.
  const network: TriageReport['network'] = networkEntries.map((e) => ({
    method: e.method ?? '',
    url: e.url ?? '',
    status: e.status ?? 0,
    response_body_snippet: '',
  }));

  // ── Compose screenshots section ────────────────────────────────────────────
  // Map pwtrace screenshot positions to contract moments:
  //   "before"  → "last-pass"  (captured just before the failing step starts)
  //   "during"  → "failure"    (captured during the failing step)
  //   "after"   → "failure"    (captured after the failing step)
  const screenshots: TriageReport['screenshots'] = [];
  for (const s of screenshotList) {
    const moment: 'last-pass' | 'failure' =
      s.position === 'before' ? 'last-pass' : 'failure';
    try {
      const base64Raw = await runPwtrace([
        'screenshot',
        '--step', String(failedStepNumber!),
        '--index', String(s.index),
        '--base64',
        tracePath,
      ]);
      // pwtrace --base64 outputs "data:image/jpeg;base64,..." on its own line,
      // followed by metadata lines (e.g., "Image dimensions: 800x450px").
      const b64Line = base64Raw.split('\n').find((l) => l.startsWith('data:'));
      if (b64Line) {
        screenshots.push({ moment, base64: b64Line.trim() });
      }
    } catch {
      // If screenshot extraction fails, skip this entry rather than crashing.
    }
  }

  return {
    header,
    failed_step,
    recent_actions,
    console: consoleSection,
    network,
    screenshots,
    dom_snippet: domSnippet,
  };
}
