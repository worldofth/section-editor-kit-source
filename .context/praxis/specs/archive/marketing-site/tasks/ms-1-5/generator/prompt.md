# Generator: ms-1-5 — Inherit the brand-conformance test gate (smoke + em-dash + widened banned-word)

You are a generator implementing task ms-1-5 of the `marketing-site` spec. You port the docs-site Vitest brand-conformance gate into `marketing-site/` — the non-empty smoke guard and the em-dash gate — and you WIDEN the banned-term gate from docs-site's four terms to the full brand banned list, with a per-(file, line, term) allowlist for legitimate hits. This gate is the brand-conformance regression net that runs in CI from Phase 1 onward, so a future copy regression is caught mechanically rather than at a final audit.

Working directory: `/data/projects/wp-component-editor/`. All paths are relative to that root unless absolute.

## Predecessor context

This task depends on ms-1-1 (the scaffold: `vitest.config.ts`, the placeholder `src/pages/index.astro`). Read `.context/praxis/specs/marketing-site/tasks/ms-1-1/handoffs/generator-result-*.md` (latest iteration) to confirm the scaffold's test setup and content layout, then read the live `marketing-site/` tree to see what content actually exists to scan (in Phase 1 this is near-empty — likely just the placeholder page; pages are authored in Phase 3+).

## Read first (runtime-read list — read the live files)

- `docs-site/src/lib/__checks__/no-emdash.test.ts` — the gate mechanism to inherit and widen. Study its structure carefully: the shared file-read Map, the U+2014-by-`—`-escape em-dash matcher, the `BANNED_TERM_PATTERNS` record, the per-(file, line, term) `BANNED_TERM_ALLOWLIST`, and the file-discovery sanity `describe` block. Reproduce this structure, repointing the content root to marketing-site's authored content (`src/pages`, plus any content collection the scaffold defines).
- `docs-site/src/lib/__smoke__/smoke.test.ts` — copy verbatim (rename the `describe` label to marketing-site).
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — the source of truth for the banned list. The `terminology-bank.banned` array is the full brand banned list; note it ALREADY includes both the terminology bans (`solution`, `component`, `page builder`, `content type`, `block`, `custom`) and the hype / unearned-trust adjectives (`seamless`, `frictionless`, `effortless`, `easy`, `simple`, `powerful`, `robust`, `disrupt`, `revolutionary`, `game-changing`, `innovative`, `smart`, `clever`). Enumerate the whole array; if `voice.yaml` carries any additional banned surface elsewhere (e.g. a guardrail phrasing), fold that in too.

## Deliverables

1. `marketing-site/src/lib/__smoke__/smoke.test.ts` — the docs-site smoke test, copied verbatim with the `describe` label renamed to marketing-site. It asserts the content tree is non-empty (a broken walk that returns zero files would make every downstream assertion vacuously true).

2. `marketing-site/src/lib/__checks__/no-emdash.test.ts` — the em-dash gate plus the widened banned-term gate:
   - **Em-dash gate**: identical mechanism to docs-site — match U+2014 SPECIFICALLY by codepoint. **Author the forbidden character as its JavaScript Unicode escape `—`, NEVER the literal glyph.** A literal em-dash pasted into this file would pass the file's own assertions but silently reintroduce the character into the tree the next sweep scans, and would break this file's own gate (`dvr-2-1` / `dvr-4-1` precedent, and the `enumerate-then-reconcile` self-trip discipline). If you ever paste a glyph by accident, rewrite the line via raw bytes (a `printf`/Python snippet), not the text editor, to avoid re-pasting it.
   - **Content root**: resolve the scanned tree relative to the test file's own location (the `import.meta.dirname` idiom docs-site uses), never a hardcoded absolute path. Root the walk at marketing-site's authored-content root (`src/pages` and any content collection), wide enough that a future sibling page/collection cannot escape the gate, with an extension filter (`.astro` / `.md` / `.mdx` as appropriate) that keeps it false-positive-free.
   - **File-discovery sanity**: keep docs-site's non-zero-count guard, but scope it to reality — in Phase 1 the tree may hold only the placeholder page. Assert the walk finds the content that genuinely exists (do not assert a large count that only holds once Phase 3 pages land). The guard's purpose is "a broken walk fails loudly", not "there are N pages".

3. **The widened banned-term set** — this is a completeness contract, and completeness must be established inventory-independently (lesson `enumerate-then-reconcile-for-completeness-contracts`, weight 3):
   - **Enumerate the banned terms directly from `voice.yaml`**, not from any list quoted in this prompt or the plan. Read the entire `terminology-bank.banned` array (it holds both the terminology bans and the hype/unearned-trust adjectives), plus any other banned surface `voice.yaml` carries, and treat that live read as the floor-independent source. Do NOT seed the set from a prompt inventory (an inventory's gaps are invisible to any inventory-anchored check).
   - **Reconcile every distinct banned term to exactly one disposition** in a table in your handoff (`term | included-as-pattern | reason`, or `excluded | reason`). Every term in `voice.yaml`'s banned surface gets a row. A term present in `voice.yaml` but absent from the reconcile table is an unfinished deliverable.
   - **Author each included term as a `BANNED_TERM_PATTERNS` entry** with a word-boundary-aware regex (mirror docs-site's `\b` discipline — e.g. `\bcomponent\b` singular so plural import paths are structural non-matches; a phrase like `page builder` / `content type` matched as the phrase). Terms with high false-positive risk in technical prose (`block` collides with Gutenberg block editor and `block-padding`/`blocks/<handle>.yaml` identifiers; `custom` collides with "custom fields" and CSS custom properties) need especially careful boundaries or an explicit documented exclusion with reason — do not silently drop them; disposition them in the reconcile table.
   - The reconcile table landing in the handoff is the exit criterion for the completeness contract.

4. **Per-(file, line, term) allowlist** — mirror docs-site's `BANNED_TERM_ALLOWLIST` shape (keyed per file+line+term, not per whole file, not per substring) for genuine code-surface or brand-legitimate hits that a bare term match cannot distinguish from brand-surface prose. In Phase 1 the content is near-empty so the allowlist may be empty or tiny; the mechanism must exist and be correctly shaped for Phase 3+ content and the Phase-4 editorial pass.

## Verify

```
cd marketing-site && npm run test
```

The suite must pass green (per `test-failures-never-out-of-scope`, weight 5 — the gate must be green from the start; a "baseline-failing" gate is not a pass-eligible state). Additionally, prove the gate is NON-VACUOUS with a mutation self-test: temporarily plant a banned term and a U+2014 em dash into a throwaway file under the scanned root (write the em dash via raw bytes, not the editor), confirm the suite goes RED, then remove the plant and confirm GREEN again, leaving the tree clean. Record the red-then-green self-test in your handoff — a detection gate's entire value is that it actually detects.

## Boundaries

- Do NOT edit page/component copy to make the gate pass — in Phase 1 the content is a near-empty placeholder and should already be clean; if a genuine banned term or em dash exists in the placeholder, fix the placeholder copy (that is in scope), but do not start the Phase-4 editorial pass here.
- Do NOT widen the em-dash matcher to hyphen/en-dash/minus — U+2014 specifically (docs-site's rationale: avoid false positives on `--free` flags, `block-padding` handles, hyphenated prose, numeric ranges).

## Output

Return your result in the generator-result handoff format at `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed (absolute paths), the **banned-term reconcile table** (every distinct `voice.yaml` banned term → its disposition), the mutation self-test result (red-then-green), deviations, and lessons applied (name both `test-failures-never-out-of-scope` and `enumerate-then-reconcile-for-completeness-contracts` with how each was applied). Then write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the ms-1-1 predecessor handoff read under `predecessor_reads`.
