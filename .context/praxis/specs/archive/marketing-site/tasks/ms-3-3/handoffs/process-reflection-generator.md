agent_step: generator
predecessor_reads:
  - task_id: "ms-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to confirm index.astro's landed structure (ArticlesTeaser placement, footer links, hero shape) before editing - excerpt in the ms-3-3 prompt was not trusted as authoritative."
  - task_id: "ms-3-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to confirm starter-kit.astro / how-it-works.astro / compare.astro's landed structure, including the starter-kit.astro comment deferring link-threading to ms-3-3 (which this task resolved)."
  - task_id: "ms-2-5"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to confirm ArticleHero.astro and ArticleReadingBody.astro were already lifted into marketing-site/src/components/sections/ with their own motion/reduced-motion handling, so article.astro only needed to compose them, not re-author."
  - task_id: "ms-2-review"
    handoff: "handoffs/review-fix-result-1.md"
    notes: "Read for the BaseLayout single-Lightbox-mount contract (M1) referenced by the task prompt."
tool_friction:
  - pattern: "agent-browser CLI command-name guesses before --help"
    detail: "Tried `agent-browser resize 1280 900` and `agent-browser viewport 1280 900` as top-level commands; both failed with 'Unknown command'. Running `agent-browser --help` showed the correct form is `agent-browser set viewport <w> <h>` (viewport is a sub-option of the `set` command, not a top-level verb)."
    count: 2
  - pattern: "Preview server process not found by naive ps/pgrep match"
    detail: "`ps aux | grep \"astro preview\"` found nothing even though the server was still serving (curl returned 200 after a `pkill -f \"astro preview\"` that silently matched nothing). The actual process command line is `node .../astro/bin/astro.mjs preview --port 4321 --json` - no literal 'astro preview' substring as a standalone argv token the way the npm script name suggests. Found the real PID via `lsof -i :4321` and killed it directly; confirmed via port-probe (curl connection-refused) per the project's documented lesson on this exact trap."
    count: 1
  - pattern: "Edit tool requires Read before first edit on files only previously viewed via `cat` in Bash"
    detail: "Attempted to Edit ArticlesTeaser.astro and StarterKitHero.astro/ConvertBand.astro after only having viewed them via `cat` in a Bash call earlier in the session; Edit errored requiring a Read first. Re-read via the Read tool, then the edit succeeded."
    count: 1
clean_runs:
  - "Python-script string-replace via Bash (heredoc + .replace()) for repeated identical-pattern substitutions across a file (CompareMatrix's 4 Button/5 ArrowLink instances, MechanismSpine's 5 ArrowLink instances, SiteHeader's 2 Button instances) worked cleanly and was faster/less error-prone than four-plus separate Edit calls with ambiguous non-unique old_string matches."
  - "astro check / vitest / astro build all ran clean on first invocation after the implementation pass (bar the one self-inflicted 'block' voice-gate trip, fixed in one Edit)."
  - "agent-browser snapshot -i + get attr @ref href gave a fast, reliable way to confirm live-DOM threaded hrefs across five pages without needing full-page HTML dumps."
suggestions:
  - "For `tool_friction` entry 2 (preview-server process discovery): the project's lessons/index.yaml already carries a close cousin of this lesson (confirm a backgrounded dev server is stopped by port-probing, not pgrep) under the UX Preferences/Agent-Browser Patterns memory, but it is scoped to a different trap (pgrep false-positive from the probe command's own line) rather than this one (pgrep/ps finding nothing because the real argv has no literal script-name substring). Worth a follow-up lessons note generalizing both to 'find the server by the port it holds (lsof/ss), not by guessing its command-line string, in either direction (false positive OR false negative).'"
