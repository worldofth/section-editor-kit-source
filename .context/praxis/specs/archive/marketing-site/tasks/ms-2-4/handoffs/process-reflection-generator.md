agent_step: generator
predecessor_reads:
  - task_id: "ms-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to confirm the Icon element's API (name prop, sprite/cache-buster mechanism, manifest.json shape, build-icons.mjs pipeline) before composing <Icon name=\"close\"> into the dialog's close control, and to confirm the icon-sprite extension procedure (manifest edit + npm run build:icons) rather than hand-editing the generated sprite."
docs_site_reference_reads:
  - path: "docs-site/src/lib/lightbox/lightbox.client.js"
    notes: "Read per the task's runtime-read list as the accessible-lightbox structural reference (delegated document clicks, JS-created role=\"dialog\" overlay, Escape listener, deferred-blur focus-restore for a non-focusable <img> trigger). Used to understand WHY the native <dialog> approach avoids reimplementing this surface area (real <button> triggers vs arbitrary <img> triggers), not copied from."
  - path: "docs-site/src/lib/lightbox/integration.mjs"
    notes: "Read for comparison only, per the task's explicit note that this task does NOT use an Astro integration injectScript pattern — confirmed the component + co-located <script> approach was the right fit instead."
playground_source_reads:
  - path: "playground/src/components/sections/ProductShowcase.astro"
    notes: "Read to see the checkbox-hack lightbox this component replaces and what a media section needs from a trigger (full-size src + alt), to design a trigger contract that fits without editing this file (ms-2-5's job)."
  - path: "playground/src/components/sections/LivePreview.astro"
    notes: "Read for the same reason — a second concrete media-section shape (a <figure> with annotation pills) the trigger contract needs to compose cleanly with."
tool_friction:
  - pattern: "agent-browser CLI flag discovery for viewport and media emulation"
    detail: "Tried `agent-browser --viewport 1280x900 open <url>` (fails: unknown command) and `agent-browser viewport 1280 900` (fails: unknown command) before finding the correct form via `agent-browser --help`: `agent-browser set viewport 1280 900`. The brief's `set media reduced-motion` instruction was correct as given, but viewport-setting wasn't documented the same way in the task prompt."
    count: 2
  - pattern: "agent-browser has no `mouse click` subcommand"
    detail: "Attempted `agent-browser mouse click` for the backdrop-click test; failed with 'Unknown subcommand: click, Valid options: move, down, up, wheel'. Fixed by composing `mouse down` + `mouse up` after `mouse move` to the target coordinate."
    count: 1
  - pattern: "Astro-scoped Tailwind preflight silently defeats native <dialog> centering"
    detail: "Not a tool-call failure, but a first-screenshot surprise worth recording: the dialog rendered pinned to the top-left instead of centered. Root cause was Tailwind's preflight `margin: 0` reset overriding the UA stylesheet's `margin: auto` dialog-centering rule. Diagnosed via a screenshot, fixed with an explicit `position: fixed; inset: 0; margin: auto;` restatement, rebuilt, and re-verified with a second screenshot."
    count: 1
  - pattern: "Killing the backgrounded preview server by process-string match failed silently"
    detail: "`pkill -f \"astro preview\"` reported success but the server was still accepting connections on port 4321 afterward (confirmed via curl). The actual process command line was `node .../astro/bin/astro.mjs preview --port 4321 --json`, which doesn't literally contain the substring \"astro preview\" as a contiguous match pkill's -f matched against in this case. Found the real PID via `ps aux | rg -i preview` and killed it directly; confirmed down via curl exit 7 / http_code 000."
    count: 1
clean_runs:
  - "npm run build:icons after adding the close: x manifest entry regenerated the sprite (13 symbols) and cache-buster cleanly on the first run."
  - "agent-browser snapshot -i / click @ref / eval sequence for opening the dialog, checking document.activeElement, and confirming dialog.open state worked cleanly across every open/close cycle once the viewport-setting command was corrected."
  - "npm run type-check and npm run build both passed cleanly on the first run against the new component (before the voice-gate fix), confirming the Astro/TypeScript authoring itself had no syntax or typing issues."
suggestions:
  - "For CLI-driving tasks, the brief's Verify section names `set media reduced-motion` explicitly but not the viewport-setting form (`agent-browser set viewport <w> <h>`) — naming both together in future briefs would save the two failed discovery attempts."
  - "For any future task that stops a backgrounded dev/preview server by process-name match, prefer resolving the actual PID via `ps aux` (as done here) over a `pkill -f <literal-command-substring>` guess, since Node wrapper scripts (astro.mjs, vite.mjs, etc.) don't always contain the npm-script-level command string verbatim in their process argv."
