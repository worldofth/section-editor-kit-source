# Evaluator: ms-1-5 — Inherit the brand-conformance test gate

You are the evaluator for task ms-1-5. You run the test gate, verify it is non-vacuous and complete, and review quality, then write a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) — especially its **banned-term reconcile table** and its mutation-self-test record — and the task's `validations` array from `tasks/index.yaml` first.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark the repo-root `type-check` / `lint` / `test` / `build` tokens `not-applicable` ("root suites do not cover the isolated marketing-site package") and run only the marketing-scoped token in `validations`.

`validations` is `[marketing-test]`. Read the live `config/commands.json`, then run:

- `marketing-test` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run test`

(Run `cd marketing-site && npm install` first if `node_modules` is absent, `--legacy-peer-deps` on `ERESOLVE`.)

Capture output verbatim; read `$?`. Per `test-failures-never-out-of-scope` (weight 5): a red suite is `iterate`/`fail`, never `pass`, including any failure classified as baseline. Green is green, red is red. If the suite fails, report it and return `iterate`/`fail`.

## Phase 2: Non-vacuity self-test (mandatory for a detection gate)

A green suite over near-empty Phase-1 content proves almost nothing on its own — the gate could pass vacuously (empty walk, or matchers that never fire). Verify the gate genuinely detects. Either reproduce the mutation self-test yourself, or verify the generator's recorded red-then-green result by re-running it:

1. Plant a banned term and a U+2014 em dash into a throwaway file under the scanned content root (write the em dash via raw bytes — a `printf`/Python snippet — NOT a text editor that could normalize it).
2. Run `marketing-test` and confirm it goes RED (both the banned-term gate and the em-dash gate fire).
3. Remove the throwaway file and confirm GREEN again; confirm `git status` shows the tree clean (no leftover plant).

A gate that stays green with a planted violation is a High finding — it is a false-green net. Also confirm the file-discovery sanity guard is present and would fail loudly on an empty/broken walk (so the gate cannot pass merely because it scanned zero files).

## Phase 3: Qualitative review — completeness of the widened set

The core deliverable is a completeness contract; review it as one (lesson `enumerate-then-reconcile-for-completeness-contracts`):

- **Inventory-independent reconciliation**: the generator's handoff carries a reconcile table dispositioning EVERY distinct banned term in `voice.yaml`'s `terminology-bank.banned` (plus the unearned-trust / hype bans) to exactly one outcome (included-as-pattern with a boundary, or excluded-with-reason). Independently re-read `voice.yaml`'s banned surface and cross-check: every distinct term must appear in the table AND be reflected in the actual `BANNED_TERM_PATTERNS` (for included terms). A term in `voice.yaml` that is neither an included pattern nor an explicitly-excluded row is a Medium+ completeness finding — the reconciliation must reach each term individually, not by sampling.
- **Boundary correctness**: included terms use word-boundary-aware regexes mirroring docs-site's `\b` discipline (singular `\bcomponent\b` so plural imports are structural non-matches; phrases matched as phrases). High-false-positive terms (`block`, `custom`) are either carefully bounded or explicitly excluded-with-reason — not silently dropped.
- **Em-dash self-trip discipline**: `no-emdash.test.ts` references the forbidden character ONLY via the `—` Unicode escape, never the literal glyph. Grep the test file itself for a literal U+2014 — `cd /data/projects/wp-component-editor/ && rg -n $'—' marketing-site/src/lib/__checks__/no-emdash.test.ts ; echo "SWEEP exit=$?"` — a literal glyph in the gate file is a High finding (it self-trips and reintroduces the character).
- **Content root scope**: the scanned root is resolved via `import.meta.dirname` (not a hardcoded absolute path) and is wide enough that a future page/collection cannot escape the gate, with a false-positive-free extension filter.
- **Allowlist shape**: the per-(file, line, term) allowlist mechanism exists and is correctly keyed (per file+line+term, not per whole file), ready for Phase 3+ content even if empty now.
- **Smoke test**: copied faithfully with the describe renamed.

## Verdict

Write your result in the evaluator-result handoff format at `.context/praxis/templates/handoff/evaluator-result.md`: root tokens `not-applicable`, `marketing-test` pass/fail with output, the non-vacuity self-test result, browser `not-applicable`, and qualitative findings (with explicit note on completeness reconciliation and the em-dash self-trip grep). `pass` only when the suite is green, the gate is proven non-vacuous, the banned set is completely reconciled against `voice.yaml`, and no High+ finding stands.

After evaluating, write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
