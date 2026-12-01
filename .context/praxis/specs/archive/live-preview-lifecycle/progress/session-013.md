## Session 13 - 2026-07-17T13:00:00Z

### Task: lpl-5-review - Phase 5 review-fix: L1 diagram splice-vs-enqueue correction + 3 template catalogue changes

**Status**: passed
**Complexity**: 1hr
**Type**: review-fix

### Remediation outcome

Phase 5 review returned APPROVE with no Critical/High/Medium and one Low finding (L1). The human
decision (human-decision-result-1.md) escalated Decision 1 to **REQUEST_CHANGES — "fix all"**
(`review-fix-all-scope`: every severity incl. the sole Low), approved Decision 2 (lessons — the
review made no recommendations, nothing to apply), and approved all three Section 3 template
catalogue recommendations (Decision 3). The guide-truthfulness verdict was TRUTHFUL and the
closure-readiness verdict READY; neither was disturbed by this fix. Applied INLINE — the surface is
markdown/YAML only, and per the review-fix boundary the runtime code is walled off in both
directions (a guide/diagram-vs-code mismatch is fixed in the DOCUMENT, never in the code).

### What was done

**L1 — `initial-load-sequence.md` splice-vs-enqueue correction (fix side is the diagram):**
The diagram claimed `preview.ts` is loaded via `wp_enqueue_script()` / `wp_footer()` in two
locations the Phase 5 refresh re-stamped `status: current`. Ground truth
(`PreviewController::injectPreviewScripts`, `PreviewController.php:297-324`, called at
`renderFullPage()` line 147 after `injectDetectionWarnings`): the finished Blade HTML gets a
`str_replace('</body>', $configTag . "\n" . $scriptTag . "\n" . '</body>', $html)` splice of a
literal `<script type="module" src="…">` tag (plus a `<script type="application/json"
data-sek-preview>` config tag). No `wp_enqueue_script()` for the preview script exists anywhere in
the plugin — the two `wp_enqueue_script` calls in `AssetLoader.php` are for other scripts, and
`getPreviewScriptUrl()` only returns a URL.
- Mermaid Note (Blade-render step) — replaced the false tail `wp_footer() → preview.ts enqueued`
  with `wp_footer() emits theme footer scripts only (preview.ts is NOT enqueued here — the
  controller splices it in post-render)`.
- Mermaid flow — added an explicit `injectPreviewScripts()` controller step (after
  `injectDetectionWarnings()`, before the HTML response, matching the code order) describing the
  `str_replace` splice in plain-word phrasing that avoids the mermaid lexer-breakers.
- Key Point (line ~126) — rewrote "preview.ts is enqueued by the controller" to "preview.ts is
  spliced in by the controller, not enqueued", describing the `str_replace('</body>', …)` splice,
  the config tag, and the explicit absence of any `wp_enqueue_script()` (so it never passes through
  `wp_footer()`). Prose Key Points are outside the mermaid fence, so the literal `<script …>` /
  `</body>` syntax renders fine there.
- Frontmatter changelog — added a 2026-07-17 review-fix entry recording the L1 correction; prior
  history preserved.

**Decision 2 — lessons: nothing to apply.** The review's Section 2 made no recommendations (no new
lessons, no weight changes; both prescribed lessons genuinely applied). `lessons/index.yaml`
untouched; `total_lessons` unchanged.

**Decision 3 — template catalogue (three recommendations, all approved):**
- T-rec-1 [High]: `templates/generator/general.md` — added a "Mermaid parse self-check for
  diagram-authoring / -refresh tasks" discipline requiring a generator-side
  `npx --yes @mermaid-js/mermaid-cli -i <file> -o /tmp/<name>.svg` parse check per touched diagram
  BEFORE handoff (not relied on at the evaluator's Phase 0), naming the prose-passing lexer-breakers
  (`;`, `&lt;`/`&gt;`, raw `<`/`>`/`/` inside `Note` blocks and labels) and citing lpl-5-1 iter-1's
  four-string / one-iteration cost. Mirrored a short cross-referencing self-check note into
  `templates/documentation/deviation.md` Step 5 (Evaluate Diagrams), which also performs direct
  diagram updates.
- T-rec-2 [Medium]: `templates/evaluator/prompt-markdown-only.md` — added a "Single-trivial-gate
  exception (compose the gate as Phase 0)" clause to the selection guidance: a `validations` array
  holding a single trivially-green gate (canonically `[lint]`) over a markdown/YAML deliverable may
  still adopt this variant by composing the gate as a Phase 0 mechanical check on top of the S/P/Q
  substance, rather than forcing the standard evaluator whose suite is vacuous on a docs diff.
  Bounded to a single trivial gate; `type-check`/`test`/`build`/`browser` still route to standard.
- T-rec-3 [Low]: `templates/composition-diagram.md` — added a "product-documentation-brief"
  catalogue note beside the existing `voice-rewrite-over-stores` note, recording lpl-5-1 as the
  first product-docs `general.md` reshape (guide authored against shipped code under a truthfulness
  pin), the second instance of the parent reshape pattern but a distinct sub-shape; below the
  three-instance codification threshold, cited for a future third instance.
- Catalogue sync: `templates/composition-diagram.md` subsections + Template Reference list reviewed
  and left otherwise unchanged — no template FILE was added, renamed, removed, or materially
  re-scoped. T-rec-1/T-rec-2 are discipline additions WITHIN existing templates (their
  selection-guidance framing in the composition diagram is unaffected); T-rec-3 IS the catalogue
  edit and is applied directly.

### Validations

- `npm run lint` (phase gate) — PASS (exit 0).
- Mermaid parse self-check (dogfooding T-rec-1) on the edited `initial-load-sequence.md` —
  `npx @mermaid-js/mermaid-cli` PASS (exit 0, SVG rendered).
- Diagram rename-residue grep — `rg -in 'wce|getSections' .context/praxis/diagrams/preview/` →
  `SWEEP_DONE exit=1` (zero hits).
- L1 corrected claims re-verified against live code — `injectPreviewScripts` `str_replace('</body>',
  …)` splice at `PreviewController.php:297-324`; grep confirmed no `wp_enqueue_script` for the
  preview script anywhere in the plugin.
- `git status --porcelain` — only `.context/praxis/**` markdown/YAML (the edited diagram + three
  template files + one mirror note; the `handoffs/index.yaml` + untracked review/human-decision
  files are pre-existing review-pipeline bookkeeping). Nothing outside markdown, so `type-check` /
  `test` were correctly not required. The guide was NOT edited, so its residue grep was not needed.

### Learnings

- The L1 finding is a paradigm walled-off-code fix: the shipped mechanism (post-render `str_replace`
  splice) is correct; only the diagram mis-described it as an enqueue. Fixed the DOCUMENT, quoting
  the code — never touched `PreviewController.php`.
- T-rec-1 is self-demonstrating: the very lexer-breakers it guards against (`;`, `&lt;`/`&gt;`, raw
  `<`/`>`/`/`) are what forced me to phrase the new `injectPreviewScripts` mermaid step in plain
  words ("before the closing body tag", "a module script tag") while keeping the literal `</body>` /
  `<script …>` syntax in the outside-the-fence Key Point prose. Running the parse self-check before
  handoff (as the new discipline prescribes) confirmed the fence still renders.

### Lessons Applied

- `review-fix-all-scope` (weight 5) — applied the human's "fix all" verbatim; remediated the sole
  Low (L1) rather than deferring it as an internal-diagram nit.
- `test-failures-never-out-of-scope` / `fix-all-errors` — ran the phase gate (`npm run lint`) green;
  confirmed no validation error, pre-existing or otherwise.
- `handoff-runtime-read` (weight 5) — read the review + human-decision handoffs and the live
  `PreviewController.php` to source the shipped splice mechanism before correcting the diagram claim,
  rather than trusting the finding's line citations blind.
- `agent-git-discipline` (weight 3) — no git commits; orchestrator owns git (read-only `git status`
  only).

### Next action

- Recommend a re-review pass so Phase 5 closes on a verified remediation, then advance
  `current_phase` to 999 / `next_task` to `lpl-review-full` per the pipeline design. The three
  template catalogue changes now bind future diagram-authoring / markdown-only-evaluator /
  product-docs tasks.
