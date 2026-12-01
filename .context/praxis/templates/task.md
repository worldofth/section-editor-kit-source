[Implementation context: what to build, why, and how it fits into the broader feature]

### Files to examine
- [relevant source files with line references where helpful]

### Patterns to follow
- [existing patterns in the codebase to mirror]

### Testing considerations
- [how to validate this task, what to check]

---

## Authoring discipline: codebase facts must be runtime-verified

Any assertion about the current state of the codebase that appears in a task prompt — "X exists / does not exist", "Y is at lines N-M", "the pattern at Z is asymmetric / symmetric", "no test file currently covers this surface" — is a hypothesis at authoring time, NOT a fact at dispatch time. The codebase may have changed between the moment the prompt was drafted and the moment the executing agent reads it. Stale line numbers, removed/renamed methods, and changed file paths are the canonical failure modes.

When authoring this prompt:

1. **Verify every codebase-fact claim at the moment of authoring** by reading the named file, running the named grep, or inspecting the named pattern. Do not transcribe a claim from an upstream document (the spec, a previous task's manifest, a planning note) without re-verifying.
2. **Anchor line references by structural marker, not just by number.** Prefer "the `transformValidationToConfig` method (currently around `ConfigTransformer.php:297`)" over "lines 297-327". A bare line range goes stale silently; the named anchor lets the executing agent re-locate the surface even after intervening edits.
3. **Instruct the executing agent to re-verify codebase claims at runtime** before relying on them. Add a brief reminder near the load-bearing claim, e.g., "Re-verify this assertion against HEAD before proceeding; surface a deviation if reality differs." See the `handoff-runtime-read` lesson (weight 5).
4. **If the prompt encodes a "does NOT exist" claim, double-check.** Asymmetric-pattern claims ("X exists but Y does not") have repeatedly turned out to be wrong because the absence is harder to verify than the presence. A single `rg -F 'transformValidationToEditor' includes/` would have caught the canonical ifm-1-4 example.

When the executing agent encounters a prompt-stated codebase fact that does not match reality, surface the deviation in the generator handoff or process reflection; do not silently work around the stale fact. The orchestrator and any downstream review step needs the discovered deviation to feed back into prompt-authoring discipline.
