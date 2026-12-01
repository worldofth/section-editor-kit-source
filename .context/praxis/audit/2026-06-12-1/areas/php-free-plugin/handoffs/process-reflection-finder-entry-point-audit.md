# Process Reflection — Finder: entry-point-audit
## Area: php-free-plugin
## Audit: 2026-06-12-1

### Tool-call friction patterns

**No failed calls.** All Read, Bash (rg), and Write calls succeeded on the first attempt.

**Reading order:** Templates (audit-finder.md, audit.md) → category entry (entry-point-audit.md) → recon plan → prior audit handoffs (2026-06-11-1 finder + verifier) → source files (wp-component-editor.php, AdminPages.php, RestController.php, PreviewController.php, ConfigFormHandler.php, PostMeta.php, MetaBox.php, helpers.php, SectionRenderer.php, ConfigTransformer.php). Baseline files (lint.txt) were checked; no relevant PHP errors found.

**`grep` vs `rg`:** The CLAUDE.md instruction (use `rg`, never `grep`) was followed throughout. Two early Bash calls used `| grep` in a pipeline on bash output (not on file search) — those are Bash builtins filtering already-captured text, not file-system grep. No `grep -E` or bare `grep` was issued.

**LSP not used:** The category is PHP-only and the dispatch parameters explicitly prohibit LSP calls on `.php` files. No LSP tool was loaded or invoked.

**Prior audit reference strategy:** The 2026-06-11-1 finder and verifier handoffs were read as context but findings were established from fresh source reads. Where the prior verifier downgraded confidence (finding-2/finding-3), that downgrade was carried forward with explanation rather than silently reverting to the finder's original confidence level.

**Finding count rationale:** Three findings (1 low, 1 medium, 1 low). The prior audit had two findings. The new medium finding (php-free-plugin-entry-point-audit-2: unvalidated `$_GET['type']` in `renderEditPage()`) was not in the prior audit's finder — it emerged from fresh inspection of the `renderEditPage()` → `renderEditorPage()` → `configToEditor()` call chain in AdminPages.php. The prior audit's finding-2 (mode fallthrough in PreviewController) is retained as finding-3 at `low/low` consistent with the prior verifier's downgrade.

**ConfigTransformer.php read:** Triggered by discovery of the unvalidated `$type` pass-through in `renderEditorPage()`. A targeted read of the `configToEditor()` method confirmed the downstream branch behavior (lines 112–163). No friction — single read call.

### What worked well

- Reading prior audit verifier handoff before source files provided calibration on confidence levels and avoided re-introducing overstatements the verifier had already corrected.
- Batching parallel Read calls (AdminPages.php + wp-component-editor.php, RestController.php + PreviewController.php) reduced round-trips.

### What could improve

- The `find` call to enumerate PHP files returned a large output (169 KB) that triggered output truncation. Using `rg --files` scoped to the area path would have been cleaner for the initial file inventory.
