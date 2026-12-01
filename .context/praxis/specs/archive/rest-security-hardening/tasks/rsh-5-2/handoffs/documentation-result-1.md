# Documentation Result — rsh-5-2: Starter-kit template escaping sweep

```yaml
session_file: .context/praxis/specs/rest-security-hardening/progress/session-013.md
session_number: 13
commit_message: |
  [rsh-5-2]: fix - Starter-kit template escaping sweep across sage/starterkit/-classic

  Applied esc_url() on all url-typed href/src attributes across three themes and both
  dialects (Blade + classic-PHP). Fixed the classic-PHP esc_html($url) anti-pattern
  (entity-encodes but doesn't strip javascript: scheme). Applied sanitize_hex_color()
  on color-in-style attributes. Annotated raw sek_text() sinks with save-sanitizer
  backstop comments, leaving render-time pass-through intact (wpi-6-4 guard). Agent-
  browser confirmed javascript: URLs neutralized, malicious color bounded, shortcode
  forms still render. Both PHPUnit suites green. Inventory-independent enumeration
  across all three themes via rg surfaced the complete starterkit-classic tree and
  the classic-PHP esc_html anti-pattern. Pre-approved completeness findings per task
  brief's "plan did not name" framing.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded:
  - type: implementation_approach
    description: "Plan enumerated only the two Blade themes (sage, starterkit); inventory-independent enumeration surfaced the entire starterkit-classic PHP block-template tree (13 files). Pre-approved completeness finding per task brief."
  - type: implementation_approach
    description: "Classic-PHP files' `<?= esc_html($url) ?>` anti-pattern (entity-encodes but doesn't strip javascript: scheme) discovered in 7 classic-PHP files. Pre-approved completeness finding per task brief."

diagram_updates: null

audit_summary: null

# Assumption Validation Log Audit (rest-security-hardening/spec.md)

The spec's Assumption Validation Log contains six rows (A1–A6). This task's evidence directly or indirectly touches A3 ("Save-time-only sanitization is acceptable for v1, mirroring `the_content`").

**A3 Status Review:**

A3 is currently `Assumed (medium confidence)` / `Pending`. The task brief frames this phase as pedagogy: "starter-kit templates fix escaping-hygiene as pedagogy backstopped by the save sanitizer." The template escaping is render-time output pedagogy; the underlying defense-in-depth is the save-time sanitizer wired in Phase 2 (rsh-2-2). 

Agent-browser evidence shows the save-time sanitizer (SectionDataSanitizer, wired at all _sek_data write paths) neutralizes a `javascript:` URL end-to-end while render-time stays pass-through (raw `sek_text()` shortcode still renders full form markup). This evidence indirectly supports A3 (save-time boundary is load-bearing), but it is not a direct test of the save-time-only choice. Phase 2's rsh-2-2 browser check directly tested the sanitizer's strip/preserve behaviour; this phase's template fixes are the pedagogical render-side companion, not an independent test of the save-vs-migrate architecture decision.

**Disposition:** A3 remains `Pending`. Phase 6's full-spec hardening review (rsh-6-1, currently pending) is the more natural place to synthesize evidence across all phases and confirm A3 with a full disposition. No row updated at this phase. A3 stays:

| ID | Assumption | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|
| A3 | Save-time-only sanitization (no migration of already-stored content) is acceptable for v1, mirroring `the_content` | Pending | - | - | - |

**Rationale for no update:** The save-time sanitizer's evidence (Phase 2) is direct; the template escaping evidence (Phase 5) is pedagogical output-side hygiene, not the architecture decision itself. Overclaiming a `Confirmed` on template-level evidence would be conflating render-time pedagogy with the save-time-only-vs-migrate choice. The full-spec review has authority to synthesize all evidence and close this row.

---

## Coordination Notes

Coordination note grep audit (process-verification):

```
rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/rest-security-hardening/progress/session-013.md
```

Result: exit 1 (zero matches). Correct — this task discovered no finding deferred as out-of-scope to a later phase or a predecessor task's deliverable. The `hero.blade.php`/`hero.php` CSS-injection-adjacent surface (block-padding in `<style>` element, outside this sweep's literal grep scope and outside the two named fix patterns) was flagged as an advisory observation for phase-review awareness, not as a carry-forward register entry. No greppable token needed.

---

## Summary

**Files changed:** 31 theme template files (5 sage + 13 starterkit + 13 starterkit-classic), plus handoff index bookkeeping. All escaping fixes applied: `esc_url()` on 22 href/src sites across both dialects, `sanitize_hex_color()` on 2 color-in-style sites, `sek_text()` raw sinks left intact with backstop comments. Zero `.ts`/`.tsx` files touched; zero plugin PHP changes; `helpers.php` (`sek_text()` function) untouched.

**Validations passed:** free-plugin suite (662 tests, 1 pre-existing skip), premium-plugin suite (313 tests), agent-browser spot-check (javascript: URL neutralized, malicious color bounded, shortcode form rendered, both Blade and classic-PHP dialects).

**Deviations recorded (pre-approved completeness findings):**
1. Starterkit-classic block-template tree (13 files) surfaced by inventory-independent enumeration; plan had named it as a variant but never enumerated sites.
2. Classic-PHP `esc_html($url)` anti-pattern discovered in 7 files; same `javascript:` gap as Blade's unescaped `{{ }}`, different code idiom.

**Next task:** rsh-5-review (depends on rsh-5-1 + rsh-5-2, both now passed).
```
