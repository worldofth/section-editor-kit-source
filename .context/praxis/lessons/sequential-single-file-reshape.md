# Sequential Single-File Reshape

**What we learned**: When one file is reshaped across multiple green-throughout vertical slices (each an independent task), every successor slice must re-read the immediate predecessor's generator-result handoff to recover the *current* shape of that file — which groups already migrated, what the live `entries()`/merge list now contains, how far the sequence has progressed — and treat that handoff as authoritative over the plan's frozen breakdown. The plan's per-slice method counts and structure snapshot describe the file as it was at task-creation time, before any slice ran; trusting them re-migrates or double-counts already-moved content and restructures a merge a predecessor already appended to.

**Origin story**: Phase 4 of `string-registry-and-php-floor` reshaped the free plugin's `SEK\Strings` registry from 108 one-method-per-string statics into per-domain keyed array methods behind the `ArrayRegistry` trait, across three sequential slices (srf-4-1 scaffold + 49 methods, srf-4-2 + 11 methods, srf-4-3 + 48 methods) editing the *same* `Strings.php`. srf-4-2 and srf-4-3 each re-read the predecessor slice's `generator-result` handoff for the live merge list and already-migrated groups before editing, rather than trusting the plan's prose method-count breakdown. srf-4-2 notably recounted the 48 remaining methods from the live file rather than propagating srf-4-1's non-reconciling prose figure; `entries()` extended by clean append across all three slices with no half-migrated group and no restructured `array_merge`. The srf-4-review verdict recorded this as the load-bearing effective pattern of the phase.

**When it applies**:
- Multi-slice migrations/reshapes where each slice is its own task but all slices edit one canonical file (a registry class, a transformer, a single large config)
- Any successor slice that needs the current merge list / already-migrated set / group inventory of a file its predecessors progressively rebuilt
- Sequences where the plan's per-slice structure snapshot was frozen before the first slice ran

**Counter-examples**:
- A single-slice reshape (no predecessor within the same file to re-read)
- Slices that each create a *new* file rather than progressively rebuild one shared file (no cross-slice drift)
- Reshapes keyed to stable structural markers (group-method names, trait method signatures) rather than the plan's line numbers or counts — drift-proof by construction, though the handoff re-read still recovers the progression state

**Relationship to `handoff-runtime-read`**: This is the single-file-reshape specialisation of `handoff-runtime-read` (weight 5). The parent lesson governs any predecessor-modified-file line-number drift; this lesson names the specific shape where the *whole file is the deliverable being progressively rebuilt slice-by-slice*, so the successor needs not just corrected line numbers but the predecessor's record of how much of the reshape is already done (merge list, migrated groups, remaining count) as the authoritative starting state.

**Validation**: Codified from `string-registry-and-php-floor` Phase 4 (srf-4-review, human-approved). Proven across the two successor slices (srf-4-2, srf-4-3) of a three-slice single-file reshape; Phase 5 (pro `Strings` reshape) will re-exercise the same shape against `rename-ledger-pro.md`.
