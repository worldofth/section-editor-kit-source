agent_step: evaluator
predecessor_reads: []
tool_friction:
  - pattern: "normalizeDesignSystem call signature mismatch"
    detail: "First T4.2 attempt called normalizeDesignSystem(parsedFrontmatter) directly (passing the parsed frontmatter object itself), which silently produced an all-empty/false normalize result (default `input = {}` fallback swallowed the mismatch instead of throwing). Read design-system.mjs's source (`normalizeDesignSystem(input = {})` destructures `input.frontmatter`/`input.sidecar`/etc.) and corrected the call to `normalizeDesignSystem({ frontmatter: parsed, sourcePath })`. Re-ran and got real allowedColorKeys/allowedRadii/allowedFontSizes data to diff."
    count: 1
clean_runs:
  - "Root-export import of parseDesignFrontmatter/normalizeDesignSystem from `impeccable` worked on the first try per the prompt's explicit guidance (no deep-import subpath attempted or needed)."
  - "T0/T1/T3 perturb-and-restore cycles (design-contract.md perturbation, rules.json malformed-JSON perturbation) each completed clean on the first cp/perturb/run/restore pass — no retries, checksums matched every time."
  - "Phase 1 mechanical checks (type-check, lint, test) all passed on first invocation with no environment setup needed."
suggestions:
  - "For T4.2-shaped checks in future generative-artefact overlay tasks, the composed prompt could note that normalizeDesignSystem takes a `{ frontmatter, sidecar, sourcePath, ... }` wrapper object, not the raw parsed frontmatter — this would save the one silent-failure round-trip a fresh evaluator is likely to repeat, since the default-parameter fallback makes the wrong call shape fail silently (empty result) rather than throw."
