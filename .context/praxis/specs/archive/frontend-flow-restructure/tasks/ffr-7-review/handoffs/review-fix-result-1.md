# Review-Fix Result — Phase 7 (ffr-7-review), iteration 1

Scope executed verbatim from the recorded human decision (`handoffs/human-decision-result-1.md`):
Decision 1 REQUEST_CHANGES / fix-all (L1 + L2), Decision 2 lesson weight bump (approved),
Decision 3 template-catalogue (both approved). No re-ask; scope was pre-decided.

Baseline: HEAD is the phase-7 commit `2baaaf03`; all changes below are the only uncommitted
working-tree changes. No `git commit` was run (orchestrator owns the commit after documentation).

---

## Code Fix L1 — Uniform adopter-facing mirror-comment genericisation policy

Policy applied: **genericise all spec-internal provenance refs (`ffr-*` task IDs, `research §N`,
and the spec name `frontend-flow-restructure`) out of every adopter-facing mirror comment**,
in **lockstep** across each SKILL inline mirror AND its real committed source, preserving the
mirror-parity byte contract. The two `COORDINATION-NOTE` blocks in `generate-playground-nav.mjs`
were left VERBATIM per instruction (spec-internal register entries, anchor-exempt, omitted from
the mirror anyway).

### File 3 — `playground/astro.config.mjs` + its SKILL mirror (init/SKILL.md File 3 of 7)

Five comment edits, identical on both sides (byte-for-byte):

| Real file (line) | Change |
|---|---|
| `astro.config.mjs:11–16` (SKILL ~227) | dropped `(frontend-flow-restructure Phase 1, ffr-1-1)` and `(playground/vite.config.ts, deleted in ffr-7-1)` provenance → "Astro build-then-serve config. Replaces the retired plain-Vite dev server with an `astro build` → …" |
| `astro.config.mjs:29` (SKILL ~245) | `belongs to ffr-1-3/ffr-1-4, not this task.` → `belongs to the gate scripts themselves, not this config.` |
| `astro.config.mjs:37` (SKILL ~253) | `Static-subset fence (composition-format research §1):` → `Static-subset fence:` |
| `astro.config.mjs:52` (SKILL ~268) | `(that is ffr-1-3/ffr-1-4's concern).` → `(that concern belongs to the gate scripts).` |
| `astro.config.mjs:72` (SKILL ~288) | `regex-matchable (research §2 PRESERVE-list).` → `regex-matchable.` |

### File 6 — `scripts/generate-playground-nav.mjs` + its SKILL mirror (init/SKILL.md File 6 of 7)

Five comment/template-literal edits, identical on both sides. Two of them (the last two) are
inside the `renderIndexHtml` template literal — i.e. the generator-emitted `dist/index.html`
HTML comment, which is functional output and therefore parity-checked:

| Real file (line) | Change |
|---|---|
| `generate-playground-nav.mjs:34` (SKILL ~401) | `output tree (ffr-1-1's build-then-serve model — see` → `output tree (the Astro build-then-serve model — see` |
| `generate-playground-nav.mjs:45` (SKILL ~412) | `Altitude nesting: the frontend-flow-restructure promotes altitude` → `Altitude nesting: this playground model promotes altitude` |
| `generate-playground-nav.mjs:68` (SKILL ~435) | `See the ffr-1-1 handoff's built-output contract table:` → `The built-output contract:` |
| `generate-playground-nav.mjs:203` (SKILL ~570, emitted HTML comment) | `(ffr-1-1's Astro build-then-serve output; NOT the .astro source).` → `(the Astro build-then-serve output; NOT the .astro source).` |
| `generate-playground-nav.mjs:205` (SKILL ~572, emitted HTML comment) | `Deviation (see the ffr-1-2 generator handoff): no stylesheet is linked` → `Deviation: no stylesheet is linked` |

The remaining `ffr-*` refs in `generate-playground-nav.mjs` (lines 8–28) are all inside the two
`COORDINATION-NOTE` blocks and were intentionally left verbatim; a `rg 'ffr-|research §|frontend-flow-restructure'`
sweep confirms those are the ONLY remaining refs in the real file, and `astro.config.mjs` is fully clean.

### Re-verified mirror-parity (extract-and-diff per anchor § "Diff commands")

Extracted the SKILL File 3 and File 6 fenced blocks and diffed against the real sources:

```
File 3: diff <(sed -n '/^import { defineConfig }/,$p' astro.config.mjs) <(…SKILL File 3 body…)   → IDENTICAL
File 6: diff <(sed -n '/^\/\/ Generates the playground/,$p' nav.mjs) <(…SKILL File 6 body…)      → IDENTICAL
```

Both functional bodies (now including the genericised comments and the emitted-HTML-comment
template literal) are byte-identical between mirror and real source, modulo the permitted
reciprocal drift-guard headers and the two anchor-exempt COORDINATION-NOTE blocks. The Files 1/2
mirrors were already genericised (unchanged); Files 3/6 now match that policy — L1 resolved to
the single uniform policy across all mirrors.

Both real-file diffs are **comment-only** (no executable-logic hunk); the phase stays inside its
markdown/comment-only envelope, so no source-gate escalation was required.

## Code Fix L2 — Stale tsconfig include entry

`tsconfig.node.json:26` — removed the `"playground/vite.config.ts"` element from the `include`
array (the file was `git rm`-deleted in ffr-7-1; root `vite.config.ts` still exists and was kept):

```
- "include": ["vite.config.ts", "scripts/*.test.ts", "scripts/impeccable.d.ts", "vite-plugins/**/*.ts", "playground/vite.config.ts"],
+ "include": ["vite.config.ts", "scripts/*.test.ts", "scripts/impeccable.d.ts", "vite-plugins/**/*.ts"],
```

---

## Validation gates

| Gate | Command | Result |
|---|---|---|
| Type-check | `npm run type-check` (`tsc -b --noEmit`) | **exit 0** |
| Scripts tests | `npm run test -- scripts/` | **exit 0 — 68/68 passing** (6 files: generate-playground-nav 14, design-floor 3, generate-tokens 1, generate-design-contract 7, design-motion 26, lint-config 17) |

The nav-generator test does not assert on the emitted HTML-comment text (only on nav structure
and the "No design targets found" message), so genericising the template-literal comment is
regression-free — confirmed green.

---

## Metadata edits (applied regardless of code decision)

### Lesson weight bump (Decision 2, approved)
- `.context/praxis/lessons/index.yaml` — `inline-embedded-infra-copy-drifts-without-a-seed-directory`
  `weight: 2` → `weight: 3`. Only the weight field changed; no other entry and `total_lessons` untouched.
- `.context/praxis/lessons/inline-embedded-infra-copy-drifts-without-a-seed-directory.md` — Validation
  section updated from "One instance … Emerging — weight 2" to record **two instances** (fr-3-review M1
  origin + frontend-flow-restructure Phase 7 / ffr-7-1 as the promoting second instance) and
  "Promoted to weight 3 (ffr-7-review, human-approved)", per review-fix.md's promotion instruction.

### Template catalogue (Decision 3, both approved)
Edited `.context/praxis/specs/frontend-flow-restructure/tasks/ffr-7-1/generator/mirror-parity-anchors.md`:
1. Added a **"Per-mirror comment policy — VERBATIM vs GENERICISE (adopter-facing)"** subsection in the
   § "Diff commands" area: a 7-row mirror table with a per-mirror body/comments/exempt-blocks policy
   column, a one-line rule that **generator-emitted template-literal text counts as functional output
   for parity** (naming the `renderIndexHtml` emitted `dist/index.html` HTML comment), and the single
   uniform adopter-facing policy (genericise spec-internal refs out of ALL mirrors, in lockstep both
   sides), explicitly noting the COORDINATION-NOTE blocks as the sole legitimate remaining `ffr-*` site.
2. Extended the § "Drift-guard reciprocity" `playground/vite.config.ts` DELETE bullet with a
   **grep-before-delete preflight** rule: do not frame the grep as expected-clean; name the known live
   reference (`tsconfig.node.json` `include` entry) with its pre-decided disposition
   (**surface-and-stop, do not co-remove** — out-of-scope, tsc tolerant), and treat any unnamed hit as
   stop-and-surface. Records this as the iteration-1 slip later authorised under ffr-7-review fix-all.

---

## Files changed
- `.frameworks/frontend/routes/init/SKILL.md` (L1 mirror comments, Files 3 & 6)
- `playground/astro.config.mjs` (L1, comment-only)
- `scripts/generate-playground-nav.mjs` (L1, comment-only incl. emitted HTML comment)
- `tsconfig.node.json` (L2)
- `.context/praxis/lessons/index.yaml` (weight 2→3)
- `.context/praxis/lessons/inline-embedded-infra-copy-drifts-without-a-seed-directory.md` (Validation)
- `.context/praxis/specs/frontend-flow-restructure/tasks/ffr-7-1/generator/mirror-parity-anchors.md` (template catalogue)

## Re-review recommendation
Remediation was low-complexity and mechanically verified (extract-and-diff IDENTICAL both mirrors;
both gates green; real-file touches comment-only). A full re-review is not warranted; a light
confirmation of the parity diff and the two gate results is sufficient before documentation closes
the phase.
