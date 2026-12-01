# ffr-7-1 — Inline-mirror parity anchors, drift-guard reciprocity, and diff commands

The `init` SKILL embeds inline copies ("mirrors") of the shared playground infra so a
FRESH adopter (a project with none of this committed) can lay it down. This project
already has it all committed, so the absent-then-lay-down branch never fires here — the
mirrors are verified only by reading, not by running. The `inline-embedded-infra-copy-
drifts-without-a-seed-directory` lesson (weight 2) is the spine of this task: an inline
mirror with no automated sync silently ships a fresh adopter a stale scaffold, so every
mirror MUST byte-match its real committed source (modulo the reciprocal drift-guard
header, below), and every real source MUST carry a reciprocal DRIFT-GUARD comment
pointing back at the SKILL mirror.

## Runtime-read discipline (live wins — do NOT trust this file as a body cache)

This anchor file deliberately does NOT reproduce the full body of each large infra file.
Doing so would create a THIRD copy that drifts — the exact anti-pattern the lesson warns
against. Instead: **runtime-read each real source file listed below and reproduce its
current body verbatim into the SKILL mirror.** The real files are authoritative; the
line numbers in `project-plan.md` are stale. Read the live file, copy its body into the
mirror, adjust only the reciprocal drift-guard header and the documented genericisations.

## The new mirror set (replaces the retired "Files 1–5")

The retired set was: File 1 `.html` placeholder, File 2 `vite.config.ts`, File 3
`playground.css`, File 4 `determinism.css`, File 5 `generate-playground-nav.mjs`, plus
`design:nav`/`design:dev` package.json keys. The new set:

### Always-written per-target artefact (not shared infra — written every run)

1. **`.astro` placeholder page** →
   real source `playground/src/pages/website/placeholder-page/placeholder-variant.astro`.
   Written per target at `playground/src/pages/{target}/placeholder-page/placeholder-variant.astro`.
   Reproduce the real body, substituting `{target}` for the literal `website` in the
   title, the body comment, and the prose. The relative import paths
   (`import '../../../../playground.css'` and
   `import PlaceholderCard from '../../../components/PlaceholderCard.astro'`) are fixed by
   the `src/pages/{target}/placeholder-page/` depth — keep them exactly. This is the
   File-1 equivalent; it has no drift-guard (it is regenerated per target, not shared).

### Shared infra — absent-then-lay-down, present-then-skip

2. **`playground/src/components/PlaceholderCard.astro`** (NEW shared component) →
   real source same path. Reproduce verbatim. **Real file needs a reciprocal DRIFT-GUARD
   header ADDED** (it has none today) — an Astro frontmatter `//` comment inside the `---`
   fence, NOT an HTML comment (an HTML comment would render into built output; the
   frontmatter-fence form is the substrate-correct choice, mirroring how ffr-6-1 relocated
   the direction-contract into the frontmatter fence).

3. **`playground/astro.config.mjs`** (NEW — REPLACES the retired `vite.config.ts` mirror) →
   real source same path. Reproduce verbatim. **Real file needs a reciprocal DRIFT-GUARD
   header ADDED** (it has none today) — a `//` comment block after `// @ts-check`.

4. **`playground/playground.css`** → real source same path. Body UNCHANGED since Phase 1
   (still byte-matches the current retired-era mirror's CSS body). Real file ALREADY
   carries a reciprocal drift-guard. Reproduce the CSS body; keep the documented
   genericisation note about substituting the adopter's own
   `../src/styles/tokens.generated.css` path.

5. **`playground/determinism.css`** → real source same path. Body UNCHANGED, real file
   ALREADY carries a reciprocal drift-guard. Reproduce the CSS body.

6. **`scripts/generate-playground-nav.mjs`** → real source same path. Reworked in ffr-1-2
   to scan the BUILT `playground/dist/` tree with unbounded-depth recursion (not the
   retired `.html` fixed-3-level scan). Real file ALREADY carries a drift-guard.
   Reproduce the DRIFT-GUARD header + the descriptive header comments explaining the
   built-output model + the functional code (`scanGroup` / `scanTargets` / `renderNav` /
   `renderGroupItem` / `renderVariantItem` / `renderIndexHtml` / `countVariants` / `main` /
   the `isMainModule` guard). You MAY omit the two spec-internal `COORDINATION-NOTE`
   comment blocks from the inline mirror (they are spec lifecycle, not adopter-relevant);
   the parity check is on the functional code, not those blocks. See coordination-note
   closure below.

7. **`playground/.gitignore`** (NEW mirror — absent-then-lay-down) → real source same
   path. Reproduce verbatim (excludes `dist/`, `.astro/`, `node_modules/`). Add a
   reciprocal `# DRIFT-GUARD` comment line to the real file.

### package.json — `design:*` script keys (conditional edit, not a file write)

Four keys now (the retired mirror had only `design:nav` + `design:dev`). Add whichever
are missing; touch no other key. Exact current values (verbatim from the real
package.json):

```
"design:nav": "node scripts/generate-playground-nav.mjs",
"design:build": "astro build --root playground && npm run design:nav",
"design:preview": "astro preview --root playground",
"design:dev": "npm run design:build && npm run design:preview"
```

### Dependency install (NEW — the retired model assumed Vite was already present)

The Astro playground needs two devDependencies a plain-Vite project would not have:
`astro` (this project pins `6.4.8`) and `@tailwindcss/vite` (`^4.1.18`). The retired
`@vitejs/plugin-react` is NOT needed by `astro.config.mjs`. Add an install step to the
SKILL's absent-then-lay-down branch (`npm install -D astro@6.4.8 @tailwindcss/vite`, with
a note the adopter may take a later Astro but should pin what they install and confirm
the gate still passes). Frame it as conditional (skip if `astro` is already a dependency).

## Drift-guard reciprocity — the paired real-file touches

Each real source must point back at the SKILL mirror, and the SKILL mirror points at the
real source. The paired edits this task makes to REAL files (comment-only, no logic
change — validations stay `[]`):

- `playground/astro.config.mjs` — ADD reciprocal drift-guard header.
- `playground/src/components/PlaceholderCard.astro` — ADD reciprocal drift-guard (frontmatter-fence `//` form).
- `playground/.gitignore` — ADD reciprocal `# DRIFT-GUARD` line.
- `scripts/generate-playground-nav.mjs` — already has drift-guard; CLOSE its two `(open)`
  coordination notes (see below).
- `playground/playground.css`, `playground/determinism.css` — already reciprocal; leave
  the drift-guard headers, only update the "(Step 3, File N of 5)" back-reference if the
  file numbering in the SKILL changes.
- `playground/vite.config.ts` — **DELETE this file** (human-approved). It is inert
  (astro.config.mjs's header states "playground/vite.config.ts, now inert"), and its
  drift-guard points at a mirror being retired. Deleting it removes the stale reciprocal.
  **Grep-before-delete preflight — do NOT frame it as expected-clean; name the KNOWN live
  references and pre-decide each one's disposition here** so the generator does not
  adjudicate the surface-vs-co-remove boundary at runtime (the boundary the task reserves
  for stop-and-surface). Running `rg -F 'vite.config.ts'` (plus a `rg 'vite\.config'`
  sweep of the tsconfig set) surfaces one known live consumer:
    - `tsconfig.node.json` `include` array entry `"playground/vite.config.ts"` →
      **surface-and-stop, do NOT co-remove.** The include-array cleanup is out of this
      task's declared markdown/comment-only scope; `tsc -b --noEmit` stays exit 0 with the
      entry present (tsc silently tolerates a non-existent glob target), so it is not a
      broken-build blocker. Report it as an open, non-self-resolved finding for a
      downstream task — self-authorising the edit here is the exact
      `out-of-scope-validation` boundary violation to avoid (it was the iteration-1 slip in
      ffr-7-1; later authorised and removed under ffr-7-review "fix all").
  Any preflight hit NOT named above is an unexpected reference: stop and surface it, do
  not co-remove on your own judgment.

## Coordination-note closures (human-approved dispositions)

`scripts/generate-playground-nav.mjs` carries two `COORDINATION-NOTE (open)` blocks
addressed to this task. Both close here:

- `[ffr-1-2]` note ("the init/SKILL.md mirror still describes the retired model … that
  lockstep update is Phase 7 (ffr-7-1)") → this task performs the lockstep update, so
  flip the token to `(closed: ffr-7-1)` in the real file. The documentation step also
  records the closure per Step 3b's carry-forward register.
- `[ffr-7-1]` note (the unstyled `dist/index.html` styled-shell decision, deferred from
  ffr-1-review L2) → **human decision at task creation: ACCEPT the unstyled index as a
  standing deviation.** The styled shell is NOT built here (it would require editing the
  generator's logic + a new committed stylesheet + a test pass, pushing this task out of
  markdown-scope; Phase 8 / library is the alternative owner if it is reframed as a
  browse-surface feature). Flip the token to
  `(closed: ffr-7-1 — accepted unstyled; styled shell deferred to Phase 8 if reframed)`
  and record the acceptance in the SKILL prose (the nav is functional; every variant
  link resolves) so a future reader sees the decision.

## Diff commands (mirror-vs-real parity — the evaluator's load-bearing check)

For each shared-infra mirror, the parity contract is: the FILE BODY (everything the
adopter would receive) byte-matches the real source, EXCEPT (a) the reciprocal
drift-guard header, which intentionally differs (each names the other's location), and
(b) for the nav generator, the two spec-internal coordination-note blocks. Documented
genericisations (the tokens-CSS path note in playground.css) are permitted divergences.

### Per-mirror comment policy — VERBATIM vs GENERICISE (adopter-facing)

The parity contract is on the FILE BODY the adopter runs, but the descriptive /
provenance COMMENTS inside each mirror are adopter-facing too, and there is **one
uniform policy**: **genericise all spec-internal provenance refs (`ffr-*` task IDs,
`research §N`, the spec name) OUT OF every adopter-facing mirror comment** — an
adopter's tree has no `ffr-*` IDs, no `research §` sections, and no
`frontend-flow-restructure` spec, so a verbatim ref resolves to nothing for them.
Apply the genericisation in LOCKSTEP to BOTH the SKILL inline mirror and its real
committed source, so the byte-parity contract holds (both sides change together). Do
NOT mix policies per file — the earlier per-file split (Files 1/2 genericised, Files
3/6 verbatim) was Finding L1 (ffr-7-review) and is corrected to the uniform policy.

**Generator-emitted template-literal text counts as functional output for parity.** An
HTML comment written INSIDE a generated artefact — e.g. the `<!-- … -->` block inside
`generate-playground-nav.mjs`'s `renderIndexHtml` template literal that lands in the
built `dist/index.html` — is NOT a source comment; it is output the adopter receives, so
it is byte-parity-checked like any functional line AND is subject to the genericise-all
policy above. Genericise its spec-internal refs in lockstep too.

| Mirror | Body (functional) | Descriptive comments | Exempt-from-mirror blocks |
|--------|-------------------|----------------------|---------------------------|
| 1 `.astro` placeholder | verbatim (modulo `{target}` substitution) | GENERICISE | — (no drift-guard; per-target artefact) |
| 2 `PlaceholderCard.astro` | verbatim | GENERICISE | reciprocal drift-guard header |
| 3 `astro.config.mjs` | verbatim | GENERICISE | reciprocal drift-guard header |
| 4 `playground.css` | verbatim | GENERICISE (keep the documented tokens-CSS-path adopter-substitution note) | reciprocal drift-guard header |
| 5 `determinism.css` | verbatim | GENERICISE | reciprocal drift-guard header |
| 6 `generate-playground-nav.mjs` (incl. the `renderIndexHtml` emitted HTML comment) | verbatim | GENERICISE | reciprocal drift-guard header + the two spec-internal `COORDINATION-NOTE` blocks (real file only) |
| 7 `.gitignore` | verbatim | GENERICISE | reciprocal drift-guard header |

The two `COORDINATION-NOTE` blocks in `generate-playground-nav.mjs` are the ONLY place
`ffr-*` refs legitimately remain: they are spec-lifecycle register entries, are OMITTED
from the SKILL mirror entirely (not adopter-facing), and stay verbatim in the real file.

Extract each inline code block from the SKILL and compare against its real source, e.g.:

```
# body-only comparison, ignoring the reciprocal drift-guard header block:
cd /data/projects/wp-component-editor && diff <(sed -n '/^import/,$p' playground/astro.config.mjs) <SKILL-extracted-astro-config-body>
cd /data/projects/wp-component-editor && diff playground/playground.css <SKILL-extracted-playground-css>   # bodies match; headers reciprocal
cd /data/projects/wp-component-editor && diff playground/determinism.css <SKILL-extracted-determinism-css>
cd /data/projects/wp-component-editor && diff scripts/generate-playground-nav.mjs <SKILL-extracted-nav-generator>   # functional code matches
```

The mechanical intent matters more than the exact `sed` range: confirm that a fresh
adopter laying down the mirror would get a file functionally identical to this repo's
committed source. Any functional divergence is a drift finding.
