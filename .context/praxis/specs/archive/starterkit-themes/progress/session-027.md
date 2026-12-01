## Session 27 - 2026-09-02T17:00:00Z

### Task: skt-5-review - Phase 5 review — Sage/Blade starter kit (documentation)

**Status**: passed  
**Review Type**: phase-review  
**Verdict**: APPROVE (after review-fix remediation)

---

### Summary

Phase 5 review reached APPROVE after one review-fix pass. The Sage/Blade starter-kit fieldwork (six tasks, all passed) is architecturally sound: the twelve-template parity contract is complete and stored-shape access is provably correct, grounded in the React field-component sources; the phase's dominant risks (A4 and A8 assumption validation) closed Confirmed with live evidence; and boundary containment held (zero edits under sage/ or any plugin). No Critical or High findings. Four findings (3 Medium, 1 Low) were mechanical one-to-few-line fixes applied in the review-fix step and verified to pass lint and build.

---

### Review Findings Summary

**Critical**: 0  
**High**: 0  
**Medium**: 3  
**Low**: 1  

#### Medium Findings (all fixed)

- **M1** — spec.md AVL rows A3/A4/A6/A8 still read `Pending` with empty columns despite A4/A8 closing Confirmed and A3/A6 advancing this phase. Fix: edit the four AVL rows to match the A1/A2 shape with phase and validation method. Status: **FIXED** in review-fix (session-026).
  
- **M2** — `npm run lint:config` hardcodes `themes/sage/`, never scans the Fieldwork block YAMLs authored in Phase 5 (skt-5-2…5-6). Coverage-only (all 13 fieldwork YAMLs pass when linted directly), but Phase 6 inherits the gap. Fix: extend scan to `themes/*/resources/views/blocks` and `themes/*/config/post-types`. Status: **FIXED** in review-fix (session-026), applied once alongside Template Rec 3.

- **M3** — `hero.blade.php:34` `max-w-6xl` does not compile under Relume-overridden `theme.maxWidth` (verified absent from built CSS). Known skt-5-2 carry-forward. Fix: `→ max-w-[72rem]`. Status: **FIXED** in review-fix (session-026), verified in rebuilt `app-*.css`.

#### Low Finding (fixed)

- **L1** — `callout.yaml:6` top-level description still says "cta-1" (stale after iter-2 cta-1→cta fix). Known carry-forward. Fix: one-word change to "cta". Status: **FIXED** in review-fix (session-026).

---

### Human Decisions

Three approval gates, all APPROVE:

1. **Code Findings** — Fix all: M1, M2, M3, L1 (all findings across severities remediated by review-fix).

2. **Lessons** — Approve new lesson: "cross-theme section-embedding is scoped to the active theme" (ConfigLoader discovers sections only under `get_template_directory()`; a `sections:`/`children:` restriction to a handle in another theme resolves to `[]` and Add-section silently renders nothing). Weight 2, category architecture.

3. **Template Catalogue** — Approve all three recommendations:
   - **Rec 1 (high)**: Add ConfigLoader-scoping / trace-the-restriction directive to `templates/generator/general.md`.
   - **Rec 2 (medium)**: Pin the canonical `sweep-table-in-handoff` table header in `lessons/sweep-table-in-handoff.md`.
   - **Rec 3 (medium)**: Make `lint:config` scan every theme's blocks + post-types (same substance as M2; applied once).

---

### Remediation Applied (from session-026)

All remediations were mechanical and verified inline (no re-review gate needed per human decision):

**Code deliverables:**
- `hero.blade.php:34`: `max-w-6xl` → `max-w-[72rem]` (compiling arbitrary value under Relume's maxWidth scale).
- `callout.yaml:6`: "cta-1" → "cta" (cosmetic drift fix).

**Spec metadata:**
- `spec.md` Assumption Validation Log: rewrote A3/A4/A6/A8 rows to match A1/A2 column shape (Initial Status / Current Status / Validated When / Validation Method / Outcome), capturing Phase 5 evidence and deferring full closures to Phase 6 where appropriate.

**Tooling:**
- `scripts/lint-config.js`: now accepts one OR MORE positional directories, loops over each, aggregates results. Single-dir callers unchanged.
- `package.json`: `lint:config` script updated from `themes/sage/resources/views/blocks` → `themes/*/resources/views/blocks` and `themes/sage/config/post-types` → `themes/*/config/post-types`.
- `.context/praxis/config/commands.json`: passthrough entry; no edit needed (already reflects updated behavior).

**Lessons & templates:**
- New lesson file: `.context/praxis/lessons/cross-theme-section-embedding-scoped-to-active-theme.md` (standalone, weight 2, architecture).
- `lessons/index.yaml`: appended new lesson entry, incremented `total_lessons` 74 → 75.
- `templates/generator/general.md`: added bolded directive on ConfigLoader scoping + trace-the-restriction guidance.
- `lessons/sweep-table-in-handoff.md`: pinned canonical table header with verbatim-use instruction.

**Boundary**: No edits under `themes/sage/` or any plugin. Fieldwork theme rebuilt; pre-compiled assets verified.

---

### Assumption Validation Log Updates

Four AVL rows were narrated with Phase 5 evidence (per human-decision direction):

**A4 — Confirmed** (Phase 5, skt-5-6 evidence):
- Initial Status: Assumed (high)
- Current Status: **Confirmed**
- Validated When: Phase 5 (skt-5-6 browser render)
- Validation Method: Network-free `sek_static_map()` inline card; `<script src>` enumeration (no Maps SDK); rendered-HTML grep `maps.googleapis|google.maps|AIza…{35}` → 0 hits
- Outcome: Static-map render satisfies the showcase with no JS Maps key at render — find-us renders stored `{lat,lng,address}` as deterministic inline card. Not overclaimed on paper evidence; exercised live in the free editor.

**A8 — Confirmed (with remediation)** (Phase 5, skt-5-6 evidence):
- Initial Status: Assumed (low)
- Current Status: **Confirmed (with remediation)**
- Validated When: Phase 5 (skt-5-6 browser render)
- Validation Method: Three-field set `sections`+`shortcode`+`link`, no `global-section` (rg returns only doc-prose mentions); embedded `cta` copy renders; Add-CTA reachable after iter-2 `cta-1`→`cta` fix (ConfigLoader theme-scoping remediation)
- Outcome: Three-field set held under live render; A8-accepted redesign latitude not needed — only embed-target reachability corrected (theme-local `cta`, recorded with Phase-6 forward-warning). Block 12 viable with `global-section` removed.

**A3 — Partially Advanced (Sage side, Phase 5)** (stays Pending):
- Initial Status: Assumed (medium)
- Current Status: Pending (with grounded partial evidence)
- Validated When: Partially advanced — Phase 5 (skt-5-2…5-6, Sage side)
- Validation Method: Twelve section templates authored to shared vocabulary; terse three-part header comments held accurate; stored-shape access provably grounded in React field-component sources; all thirteen blocks browser-verified against pinned designs
- Outcome: Parity is a two-theme property; cannot close until Phase 6 authors the classic mirror. Sage side landed clean. Full closure is the Phase-6 crucible.

**A6 — Partially Advanced (Sage side, Phase 5)** (stays Pending):
- Initial Status: Assumed (medium)
- Current Status: Pending (with grounded partial evidence)
- Validated When: Partially advanced — Phase 5 (skt-5-2…5-6, Sage side); review caught one cosmetic drift
- Validation Method: All twelve Sage section templates + embeddable `cta` carry accurate, terse three-part header comments held under first multi-template exercise of convention; one callout.yaml drift ("cta-1") caught by review, not automated check (fixed in review-fix)
- Outcome: Terse comments stayed accurate across thirteen blocks without automated checker. Full closure needs Phase-6 dual-engine mirror (whether discipline holds when classic kit re-authors identical comments). Live closure is the Phase-6 crucible.

---

### Coordination Notes (all carried forward)

Open coordination notes from Phase 5 progress sessions, re-carried to Phase 6 (no in-phase resolutions):

1. **skt-5-2**: `useSvgSprite.tsx` picker 404 (plugin-scoped issue, not theme-authoring).
2. **skt-5-2**: Picker option-list vs render-manifest mismatch.
3. **skt-5-4**: Kitchen-sink `ksSwitch` naive truthy check (sage fixture).
4. **skt-3-3**: Classic `page.php` `wp_footer()` (inherited from Phase 3, relevant to Phase 6).

---

### Validations (from review-fix)

- `npm run build` (fieldwork theme): PASS — bundle emitted; `max-width:72rem` present, `max-w-6xl` absent in `app-*.css`.
- `npm run lint:config`: PASS — 24 block YAMLs + 4 post-type YAMLs across sage + fieldwork, 0 failed.
- `npm run lint`: PASS (no new lint violations from spec.md edits).
- php-test (free + premium): green (514/0-fail + 257/0-fail from skt-5-1 evaluator, retained through review-fix).

---

### Lessons Applied

- `review-fix-all-scope` — Applied to review-fix step (session-026); carries forward to documentation for full phase closure.

---

### Process Reflection

The review-fix step cleanly applied all four approved findings as mechanical edits with inline verification. The AVL narration required careful reading of the prior handoffs to extract grounded evidence (browser enumeration of `<script src>`, grep hit counts, live ConfigLoader behavior) and map it to the AVL row shape (distinguishing Confirmed from Partially Advanced based on whether the claim is fully or partially closed). The coordination-note carryforward was a careful recount of all prior sessions to ensure none were inadvertently resolved. The prompt's task-specific instruction on A3/A6 "do not overclaim" required restraint: both stay Pending despite grounded Sage-side evidence, because parity is fundamentally a two-theme property that cannot close until Phase 6's classic mirror exists.

---

### Next Action

Phase 5 review documentation complete. Phase boundary crossed. Advance to Phase 6 task skt-6-1 (Scaffold the classic theme).
