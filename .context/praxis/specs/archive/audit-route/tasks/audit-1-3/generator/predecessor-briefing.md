# Predecessor Briefing — audit-1-3

Layer 2 of the Cross-Source Schema Parity defence. Live files win — if a quoted block here disagrees with the live source, the live source is authoritative.

## Two Predecessors — audit-1-1 and audit-1-2

audit-1-3 has two passed predecessors. The runtime-read protocol:

1. **audit-1-2's latest passed handoff** (immediate predecessor; latest wins for shape):
   ```
   .context/praxis/specs/audit-route/tasks/audit-1-2/handoffs/generator-result-*.md
   ```

2. **audit-1-1's latest passed handoff** (original schema origin):
   ```
   .context/praxis/specs/audit-route/tasks/audit-1-1/handoffs/generator-result-*.md
   ```

3. **Three representative predecessor deliverables** (read in full as canonical shape):
   ```
   .frameworks/praxis/routes/audit/categories/lessons-compliance.md           # audit-1-1, project-aware: true
   .frameworks/praxis/routes/audit/categories/subprocess-injection.md         # audit-1-2, language: ts, real pre-filter
   .frameworks/praxis/routes/audit/categories/inconsistent-patterns.md        # audit-1-2, language-agnostic, likely (none) lesson reference
   ```

If audit-1-1 and audit-1-2 disagree on structure (a renamed sub-heading, a different pin-sentence wording, a different `(none)` rationale phrasing), **audit-1-2 wins** (latest predecessor wins per lesson `cross-category-schema-parity-via-predecessor-read`). Flag the divergence in your handoff so the phase review can decide whether to backport audit-1-2 into audit-1-1's files or vice versa.

## Canonical Source 1 — Spec § Starter category set (rows 8–14)

Verbatim quote from `.context/praxis/specs/audit-route/spec.md` § Data Models > Starter category set, the seven rows audit-1-3 owns:

```markdown
Read-checkable:
8. `comments` — Stale, redundant, or describing decisions no longer relevant
9. `error-handling-theater` — Swallowed errors, log-and-rethrow, generic handlers
10. `test-quality` — Tests passing without meaningful assertions, mock-of-mock tests, happy-path-only coverage
11. `documentation-code-mismatch` — READMEs/docs describing earlier versions

Boundary-focused:
12. `entry-point-audit` — Public APIs, route handlers, CLI commands — places where contracts matter most
13. `boundary-contract-drift` — Types and interfaces that have grown incoherent
14. `config-and-environment` — Scattered config, magic values, environment assumptions
```

These short descriptions are starting points; your `## What it looks for` section elaborates each into 1–3 paragraphs.

## Canonical Source 2 — Project-Plan § audit-1-3 critical clauses

Verbatim quote from `.context/praxis/specs/audit-route/project-plan.md` § Phase 1 > audit-1-3:

```markdown
   - Pattern: Same per-entry shape as `audit-1-1` and `audit-1-2`. These categories' deterministic pre-filter field declares `none` (or a partial pre-filter where applicable, e.g., `test-quality` could pre-filter to `*.test.{ts,tsx}` files); each entry's do-NOT-flag list is critical because these are the categories most prone to over-flagging
   - Validation: files exist; each entry has all required sections; the do-NOT-flag list is non-empty and lists at least 3 concrete anti-noise items per category
```

The plan codifies:
- Deterministic pre-filter is `none` for most (partial for `test-quality`)
- Do-NOT-flag list is critical
- ≥3 concrete anti-noise items per category

## Canonical Source 3 — Research 04 § Negative-instruction lists (key paragraph)

Verbatim quote from `.context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md` § Patterns to adopt:

```markdown
**Negative-instruction lists.** Cloudflare's specialists carry explicit "do NOT flag" lists per category. The single highest-leverage anti-noise mitigation in the prior art.
```

And from § Anti-patterns to avoid (the failure modes negative-instruction lists guard against):

```markdown
**Free-form "find anything wrong" prompts.** Triggers null-finding anxiety: *"if the job is to find a bug and success depends on finding it, the model will find something, even if it's pretty obscure and isn't really a bug."*

**Speculative "what if someone later..." findings.** Discard at the verifier — only findings grounded in concrete cited code paths survive.
```

These quotes drive each file's `## Prompt fragment` framing (positive instructions: "judge intent over the candidate set; cite concrete evidence") and `## Do NOT flag` framing (negative instructions: specific anti-noise items per category).

## Canonical Source 4 — Lesson files (path verification for the three direct-citation cases)

```
.context/praxis/lessons/spec-assumption-verification.md          → cited by documentation-code-mismatch.md
.context/praxis/lessons/wp-cross-plugin-hook-contract.md         → cited by boundary-contract-drift.md
.context/praxis/lessons/docker-runner-env-var-propagation-is-three-layers.md  → cited by config-and-environment.md (or (none) with rationale)
```

Verify:

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/{spec-assumption-verification,wp-cross-plugin-hook-contract,docker-runner-env-var-propagation-is-three-layers}.md
```

Three matches expected. A missing file is a flag-and-fall-back to `(none)` rendering with rationale.

## Canonical Source 5 — Pin sentence verbatim wording

Read audit-1-2's `subprocess-injection.md` or `barrel-files.md` and locate the pin sentence (typically near the end, after the schema-overlap surface). Reproduce its wording **verbatim** in all seven of your new files. If audit-1-1 and audit-1-2 use slightly different wording, audit-1-2 wins.

Probable wording (verify against the live file):

```
This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.
```

If the live file's wording differs (a trailing period dropped, a different phrasing of "is a finding"), use the live file's wording verbatim. The pin's job is to anchor every file to one canonical source; drift in the pin wording across files IS the schema-parity failure the lesson catches.

## Canonical Source 6 — Approved barrel exception (cross-reference for config-and-environment)

From `.claude/CLAUDE.md` and the `barrel-files` lesson — the approved exception path `src/lib/iconRegistry.ts`. Your `config-and-environment.md` may need to cite this if it discusses "scattered config" patterns; the iconRegistry is technically a config-like surface (a centralised map) but is the deliberate project policy. Do not flag it.

## Per-Category `## What it looks for` Framing Notes

Brief framing notes per category. Your `## What it looks for` section elaborates each into real prose (the predecessor pattern is 1-3 paragraphs).

- **comments.md** — Stale/redundant/misaligned comments. Stale = describes code that has since changed. Redundant = restates what the code itself communicates (e.g., `// increment x` next to `x++`). Misaligned = describes a different invariant than the code's actual behaviour.

- **error-handling-theater.md** — `catch(e) {}` (swallowed errors), `catch(e) { log(e); throw e }` (log-and-rethrow obscuring the original stack), generic `throw new Error('failed')` at unrecoverable paths, `try { ... } catch { return null }` patterns that hide bugs.

- **test-quality.md** — Test files passing without meaningful assertions (no `expect(...)` or only structural assertions like `expect(result).toBeDefined()`). Mock-of-mock chains where the inner mock obscures the contract. Happy-path-only coverage where edge cases (null, empty, error states) aren't tested.

- **documentation-code-mismatch.md** — README files describing v1 when the code is v2. Comments in docs files referencing removed features. Setup instructions that don't match current scripts (e.g., `make up` vs `docker compose up`). Doc files describing API endpoints that have been renamed.

- **entry-point-audit.md** — Public exports from `src/` index files or top-level modules. Express/REST route handlers. CLI command entry points. Functions whose contract surfaces to other plugins. The question: does the entry point validate inputs, document preconditions, and handle errors at the boundary?

- **boundary-contract-drift.md** — TypeScript interfaces / types exported as public API surface that have grown by accretion (new optional fields, new generic parameters, new utility types) without the original contract being clarified. Discriminated unions whose variants have proliferated. Types that contradict themselves (an optional field whose absence is checked but whose presence implies another invariant elsewhere).

- **config-and-environment.md** — Hard-coded paths in source files that should be config. Magic numbers/strings (e.g., `setTimeout(handler, 300)` where `300` is a debounce value that should be named). Environment variable usage that doesn't traverse the three-layer propagation chain (Docker compose → FPM pool → request env, per the `docker-runner-env-var-propagation-is-three-layers` lesson). Scattered config across multiple files where centralisation would clarify ownership.
