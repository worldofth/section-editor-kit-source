---
id: subprocess-injection
title: Subprocess Injection
applicability: language: ts
project_aware: false
---

This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.

## What it looks for

Node.js subprocess calls that use `exec`, `execSync`, or `spawn({ shell: true })` — patterns that allow shell-injection when any user-supplied or externally-sourced value is interpolated into the command string. The lesson `subprocess-injection-via-args-array` defines the safe alternative: `execFile` (or `execFileAsync`) with arguments passed as an array, never concatenated into a command string, and never with `shell: true`.

The category does not require a user-supplied value to be traceable end-to-end; the presence of a forbidden pattern at any subprocess call site is sufficient for a candidate finding. Intent judgement (whether the call is actually exploitable) is the finder agent's job after the pre-filter narrows the set.

## Deterministic pre-filter

Three independent `rg -F` greps; the candidate set is the union of all matches:

```bash
rg -F 'exec(' src/ tests/ vite-plugins/
rg -F 'execSync(' src/ tests/ vite-plugins/
rg -F 'shell:true' src/ tests/ vite-plugins/
```

Each command lists file:line matches for one forbidden pattern. `rg -F 'exec('` catches both `exec(` and `execSync(` — run `rg -F 'execSync('` separately to surface explicit synchronous calls cleanly. Also run `rg -F 'shell: true'` (with a space) as a supplementary check; the two variants (`shell:true` / `shell: true`) cover different code-style preferences.

No install dependency required — `rg` is available in the project environment.

## Exemplar findings

- GOOD: `vite-plugins/transform.ts:14` — `exec('git log --oneline ' + branch)` concatenates `branch` directly into a shell string; `subprocess-injection-via-args-array` requires `execFile('git', ['log', '--oneline', branch])`.
- BAD: Flagging `src/utils/shellQuote.ts` for containing the string literal `'exec('` in a comment or string constant — pre-filter false positives in comments or string values are not subprocess calls.

## Prompt fragment

Given the candidate set produced by the pre-filter greps, judge each match:

1. Confirm the match is an actual subprocess call site (not a comment, string literal, or test mock asserting the forbidden pattern).
2. Check whether the call uses `execFile` / `execFileAsync` with an args array. If yes, it satisfies the lesson — not a finding.
3. Check for `shell: true` or `shell:true` in spawn/fork options — any occurrence is a finding regardless of whether arguments appear to be static.
4. Check whether any argument is constructed by string concatenation or template literal interpolation of a variable — if yes, escalate to HIGH severity.

Output one finding per call site, citing file:line, the forbidden pattern matched, and the severity (HIGH = interpolated variable; MEDIUM = hard-coded string with `exec`/`execSync`/shell flag; LOW = pattern found in test mock or fixture that mirrors the forbidden shape without executing it).

Do NOT suggest a fix — audit only. Do NOT request the full file as context; read ±10 lines around each candidate line.

## Do NOT flag

- Don't flag `execFile` or `execFileAsync` calls — these are the safe pattern the lesson prescribes.
- Don't flag matches inside comments (`//`, `/* */`, or JSDoc blocks).
- Don't flag matches inside string literals that are not passed to a subprocess function (e.g., a string containing `'exec('` in a help-text or error-message constant).
- Don't flag test assertions that use `toHaveBeenCalledWith('exec(')` or similar — the mock setup is not itself a subprocess invocation.
- Don't speculate about future callers or hypothetical injection paths not grounded in a concrete call site in the candidate set.

## Lesson references

- `.context/praxis/lessons/subprocess-injection-via-args-array.md` — four-pattern checklist (execFile-only, args-as-array, no-shell, no-Sync) the pre-filter targets; defines severity criteria for variable-interpolation cases
