agent_step: generator
predecessor_reads:
  - task_id: "srf-2-1"
    handoff: "progress/session-004.md"
    notes: "Read to confirm sek-core ArrayRegistry trait status and Phase 2 sequencing context (srf-2-2 is next-by-position); not load-bearing for make-pot mechanics itself."
tool_friction:
  - pattern: "wp i18n make-pot silently extracts zero strings from self::DOMAIN call sites"
    detail: "The task's prescribed command (--domain=<literal> --skip-audit, no --ignore-domain) ran cleanly with exit 0 and 'Success' messaging, giving no signal that anything was wrong — it just quietly produced an 8-msgid .pot instead of ~108. Caught only by manually counting msgids against the spec's known inventory and noticing the mismatch, then building an isolated one-file probe (self::DOMAIN vs literal domain, side by side) to isolate the exact mechanism before trusting a fix."
    count: 1
  - pattern: "dist/ build-output tree scanned despite task's runtime-read note claiming otherwise"
    detail: "Full non-restricted make-pot run pulled in 5 unexpected msgids per plugin sourced from dist/assets/main-<hash>.js. Traced via #: location-comment breakdown (rg -o '^#: \\S+' | sort | uniq -c) rather than eyeballing the whole .pot file, which made the anomaly immediately visible as a distinct file-source cluster."
    count: 1
  - pattern: "Makefile recipe quoting/escaping for sed inside nested bash -c and Make's $ → $$ rules"
    detail: "Needed to reason through three escaping layers (Make recipe, outer single-quoted bash -c, inner sed replacement) to normalize the POT-Creation-Date line. Resolved by testing the sed command directly in-container first (outside the Makefile) to nail the exact backslash count, then transplanting the proven string into the Makefile recipe rather than iterating inside the Makefile itself."
    count: 1
clean_runs:
  - "docker compose up -d for both free and premium stacks came up cleanly on the first try with no manual intervention."
  - "composer.json edits (scripts block after autoload-dev) parsed and validated (composer validate + node JSON.parse) on the first attempt for both plugins."
  - "Makefile target ran correctly end-to-end (both plugins, mkdir -p, make-pot, sed normalization, graceful pro-plugin skip guard) on the first full dispatch after the escaping was worked out in isolation."
  - "make test (both suites) passed cleanly with zero regressions on the first post-change run."
suggestions:
  - "For any future make-pot-adjacent task in this spec (e.g. srf-6-1's freshness check), the task prompt should explicitly instruct the generator to verify msgid counts against the spec's known inventory numbers as a mandatory sanity gate BEFORE treating any successful ('Success: POT file generated') make-pot run as trustworthy — a clean exit code is not evidence of correct extraction when a domain-resolution or scan-scope mismatch is silently dropping strings."
  - "Task prompts that assert an environment fact ('no build-output tree to exclude') as settled context should be phrased as a hypothesis to verify rather than a given, per spec-assumption-verification — this would have flagged the dist/ exclusion need earlier in the read-before-writing pass instead of after the first real generation run surfaced it empirically."
