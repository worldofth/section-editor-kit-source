agent_step: finder
predecessor_reads: []
tool_friction:
  - pattern: "rg commands initially omitted full path and returned no output"
    detail: >
      First rg calls for 'notice', 'addAdminNotice', 'is-dismissible', and
      'permission_callback' were run with the relative area path
      (site/web/app/plugins/wp-component-editor/) but with no cwd context,
      which silently returned empty output. Retried with -i flag and scoped
      to includes/ subdirectory, which succeeded. The issue was the zsh cwd
      resetting between bash calls — relative paths failed when the shell's
      cwd was not the project root. Resolved by using the includes/ subpath
      directly and confirming rg found results.
    count: 3
  - pattern: "Pre-filter catalogue commands reference src/ path not applicable to PHP area"
    detail: >
      The catalogue entry's deterministic pre-filter commands reference `src/`
      as the search path, which is the TypeScript source root. This area is
      PHP-only. Commands were adapted to the PHP area path without friction once
      the path mismatch was noticed, but the adaptation required a mental
      translation step not described in the catalogue entry.
    count: 1
clean_runs:
  - "rg try/catch and catch\\s*\\( scans across includes/ produced complete, accurate hit lists on first attempt after path was corrected"
  - "rg public function scan for naming-convention pre-filter produced comprehensive results in a single call"
  - "Read calls on ConfigLoader.php, ConfigFileManager.php, ClipboardRepository.php, and AdminPages.php all resolved on first attempt with correct line offsets"
  - "Handoff directory creation (mkdir -p) succeeded on first call; no path-discovery loop required"
suggestions:
  - >
    Catalogue entry inconsistent-patterns.md pre-filter commands hardcode `src/` as the
    search root. For language-agnostic categories applied to PHP areas, the finder must
    mentally translate — this is a recurring friction pattern. Adding a note to the
    pre-filter section ("Adapt the path argument to your assigned area path from the
    recon plan") would eliminate the silent no-output failure that results from running
    src/-scoped rg against a PHP area.
  - >
    The process-reflection template instructs agents to write to
    `handoffs/process-reflection-generator.md` (singular, per the template body text),
    but the dispatch parameters correctly specify a per-category filename
    (`process-reflection-finder-inconsistent-patterns.md`) to prevent collision between
    parallel finders. The template's example filename is therefore misleading for
    parallel-finder dispatches; updating the template to say
    `handoffs/process-reflection-{step}-{category}.md` would align it with the actual
    dispatch convention.
