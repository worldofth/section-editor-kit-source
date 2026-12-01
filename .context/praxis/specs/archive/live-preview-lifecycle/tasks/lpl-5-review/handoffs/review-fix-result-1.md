# Review Fix: Phase 5 (lpl-5-review, iteration 1)

**Path:** INLINE (markdown/YAML only — no task creation).
**Scope authority:** `handoffs/human-decision-result-1.md` — Decision 1 REQUEST_CHANGES "fix all"
(`review-fix-all-scope`, sole finding L1); Decision 2 approve (no lesson recommendations exist —
nothing to apply); Decision 3 approve all three template catalogue recommendations.
**Progress session:** `progress/session-013.md`.
**Process reflection:** `handoffs/process-reflection-review-fix.md`.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: `initial-load-sequence.md` claims `preview.ts` is loaded via `wp_enqueue_script()`/`wp_footer()` (mermaid Note tail + Key Point) | Low | Fixed | Corrected the DOCUMENT to the shipped mechanism (walled-off code untouched). Replaced the false `wp_footer() → preview.ts enqueued` Note tail; added an explicit `injectPreviewScripts()` controller step showing the `str_replace` splice (placed after `injectDetectionWarnings`, matching code order); rewrote the "preview.ts is enqueued" Key Point to describe the post-render `str_replace('</body>', …)` splice of a literal `<script type="module" src="…">` tag (+ JSON config tag) and the explicit absence of any `wp_enqueue_script()`; added a changelog frontmatter entry. |

## Deferred Findings

None. The sole finding (L1) was in "fix all" scope and is fixed.

## Ground-truth verification (L1)

- `PreviewController::injectPreviewScripts` at `PreviewController.php:297-324` performs
  `str_replace('</body>', $configTag . "\n" . $scriptTag . "\n" . '</body>', $html)`; `$scriptTag`
  is `'<script type="module" src="' . esc_url($scriptUrl) . '"></script>'`. Called at
  `renderFullPage()` line 147, AFTER `injectDetectionWarnings` (line 146) — the diagram step order
  now matches.
- `rg 'wp_enqueue_script'` over `includes/` confirms the only two `wp_enqueue_script` calls live in
  `AssetLoader.php` and are NOT the preview script; `getPreviewScriptUrl()` only returns a URL. No
  enqueue of the preview script exists anywhere in the plugin. The finding's claim is confirmed and
  the correction is faithful.

## Lesson Changes Applied

None. Decision 2 recorded that the review's Section 2 made no recommendations (no new lessons, no
weight changes; both prescribed lessons genuinely applied). `lessons/index.yaml` untouched;
`total_lessons` unchanged.

## Template Catalogue Changes Applied

- **T-rec-1 [High]** — `templates/generator/general.md`: added a "Mermaid parse self-check for
  diagram-authoring / -refresh tasks" discipline block requiring a **generator-side**
  `npx --yes @mermaid-js/mermaid-cli -i <file> -o /tmp/<name>.svg` parse check per touched diagram
  BEFORE handoff (not deferred to the evaluator's Phase 0), enumerating the prose-passing
  lexer-breakers (`;`, `&lt;`/`&gt;`, raw `<`/`>`/`/` inside `Note` blocks and node labels) and
  citing lpl-5-1 iter-1's four-string / one-iteration cost. Mirror note added to the "and/or" second
  landing named in the recommendation — `templates/documentation/deviation.md` Step 5 (Evaluate
  Diagrams), which also makes direct diagram updates — cross-referencing the generator discipline.
- **T-rec-2 [Medium]** — `templates/evaluator/prompt-markdown-only.md`: added a "Single-trivial-gate
  exception (compose the gate as Phase 0)" clause to the selection guidance. A `validations` array
  holding a single trivially-green gate (canonically `[lint]`) over a markdown/YAML deliverable may
  adopt this variant by composing the gate as a Phase 0 mechanical check on top of the always-on
  S/P/Q substance, rather than forcing the standard evaluator whose suite is vacuous on a docs diff.
  Bounded: `type-check`/`test`/`build`/`browser` still route to standard. Cites lpl-5-1's
  manifest-documented override.
- **T-rec-3 [Low]** — `templates/composition-diagram.md`: added a "product-documentation-brief"
  catalogue note beside the existing `voice-rewrite-over-stores` note, recording lpl-5-1 as the
  first product-docs `general.md` reshape (guide authored against shipped code under a truthfulness
  pin), the second instance of the parent reshape pattern but a distinct sub-shape from voice-rewrite;
  below the three-instance codification threshold; cited for a future third instance.
- **Composition diagram sync:** reviewed, no further changes needed. No template FILE was added,
  renamed, removed, or materially re-scoped — T-rec-1/T-rec-2 are discipline additions WITHIN
  existing templates (their subsection framing + Template Reference list entries in the composition
  diagram are unaffected), and T-rec-3 IS the composition-diagram edit, applied directly beside the
  matching existing catalogue note.

## Validation

| Gate | Result |
|---|---|
| `npm run lint` (phase gate) | PASS (exit 0) |
| Mermaid parse self-check on edited `initial-load-sequence.md` (dogfooding T-rec-1) | PASS (exit 0, SVG rendered) |
| Diagram rename-residue grep `rg -in 'wce|getSections' .context/praxis/diagrams/preview/` | `SWEEP_DONE exit=1` (zero hits) |
| L1 corrected claims re-verified vs live `PreviewController.php` | Confirmed (splice at :297-324; no preview-script enqueue anywhere) |
| `git status --porcelain` — surface containment | `.context/praxis/**` markdown/YAML only |

`npm run type-check` / `npm run test` were correctly not run — `git status` shows nothing outside
markdown/YAML (the edited diagram + three template files + the deviation.md mirror note; the
`handoffs/index.yaml` mod and untracked review/human-decision files are pre-existing review-pipeline
bookkeeping, not this fix). The guide was NOT edited, so its residue grep was not required.

## Routing

Recommend a **re-review pass** so Phase 5 closes on a verified remediation. On a clean re-review, the
documentation step advances `current_phase` to 999 / `next_task` to `lpl-review-full` per the
pipeline design. The three template catalogue changes now bind future diagram-authoring,
markdown-only-evaluator, and product-docs tasks. No task marked `failed`; lpl-5-1 remains `passed`.
