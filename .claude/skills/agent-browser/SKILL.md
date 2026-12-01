---
name: agent-browser
description: Browser automation CLI for AI agents. Use when the user needs to interact with websites, including navigating pages, filling forms, clicking buttons, taking screenshots, extracting data, testing web apps, or automating any browser task. Triggers include requests to "open a website", "fill out a form", "click a button", "take a screenshot", "scrape data from a page", "test this web app", "login to a site", "automate browser actions", or any task requiring programmatic web interaction.
allowed-tools: Bash(agent-browser:*)
---
<!-- Modified by Section Editor Kit: local changes to the agent-browser skill (vercel-labs/agent-browser, Apache-2.0). See THIRD-PARTY.md. -->

# Browser Automation with agent-browser

## Core Workflow

Every browser automation follows this pattern:

1. **Navigate**: `agent-browser open <url>`
2. **Snapshot**: `agent-browser snapshot -i` (get element refs like `@e1`, `@e2`)
3. **Interact**: Use refs to click, fill, select
4. **Re-snapshot**: After navigation or DOM changes, get fresh refs

```bash
agent-browser open https://example.com/form
agent-browser snapshot -i
# Output: @e1 [input type="email"], @e2 [input type="password"], @e3 [button] "Submit"

agent-browser fill @e1 "user@example.com"
agent-browser fill @e2 "password123"
agent-browser click @e3
agent-browser wait --load networkidle
agent-browser snapshot -i  # Check result
```

## Essential Commands

```bash
# Navigation
agent-browser open <url>              # Navigate (aliases: goto, navigate)
agent-browser close                   # Close browser

# Snapshot
agent-browser snapshot -i             # Interactive elements with refs (recommended)
agent-browser snapshot -i -C          # Include cursor-interactive elements (divs with onclick, cursor:pointer)
agent-browser snapshot -s "#selector" # Scope to CSS selector

# Interaction (use @refs from snapshot)
agent-browser click @e1               # Click element
agent-browser fill @e2 "text"         # Clear and type text
agent-browser type @e2 "text"         # Type without clearing
agent-browser select @e1 "option"     # Select dropdown option
agent-browser check @e1               # Check checkbox
agent-browser press Enter             # Press key
agent-browser scroll down 500         # Scroll page

# Get information
agent-browser get text @e1            # Get element text
agent-browser get url                 # Get current URL
agent-browser get title               # Get page title

# Wait
agent-browser wait @e1                # Wait for element
agent-browser wait --load networkidle # Wait for network idle
agent-browser wait --url "**/page"    # Wait for URL pattern
agent-browser wait 2000               # Wait milliseconds

# Capture
agent-browser screenshot              # Screenshot to temp dir
agent-browser screenshot --full       # Full page screenshot
agent-browser pdf output.pdf          # Save as PDF
```

## Common Patterns

### URL Quoting (zsh)

URLs containing query parameters (`?`, `&`, `=`) MUST be wrapped in double quotes when passed to `agent-browser open` from a zsh shell. Without the quotes, zsh's glob expansion treats `?` as a single-character wildcard and the command fails with `no matches found`.

```bash
# Correct — query parameters quoted
agent-browser open "https://example.com/wp/wp-admin/admin.php?page=wce-config"

# Wrong — zsh expands ? as a glob and fails with "no matches found"
agent-browser open https://example.com/wp/wp-admin/admin.php?page=wce-config
```

The same rule applies to URLs containing `&` (multiple query params) and to file:// URLs with query-shaped fragments. Default to double-quoting any URL the agent-browser CLI receives.

### Form Submission

```bash
agent-browser open https://example.com/signup
agent-browser snapshot -i
agent-browser fill @e1 "Jane Doe"
agent-browser fill @e2 "jane@example.com"
agent-browser select @e3 "California"
agent-browser check @e4
agent-browser click @e5
agent-browser wait --load networkidle
```

### Selecting the preview iframe (WYSIWYG-iframe exclusion)

When instrumenting or capturing inside an iframe on a page that also mounts a WYSIWYG / TinyMCE editor field (any SEK section with a wysiwyg field), `document.querySelector('iframe')` is **ambiguous** — TinyMCE mounts its own iframe, so `querySelector('iframe')` may resolve to the editor's frame instead of your target (e.g. the SEK preview iframe). Which one wins depends on DOM order, so a selector that resolved correctly *before* a wysiwyg field mounted silently binds to the wrong frame the moment one does. Exclude WYSIWYG iframes by their id prefix:

```bash
agent-browser eval "(() => {
  const ifr = [...document.querySelectorAll('iframe')].find(f => !f.id.startsWith('wysiwyg'));
  // ... instrument ifr.contentWindow (patch fetch, wrap hooks, add listeners) ...
})()"
```

TinyMCE mounts its iframes with an `id` beginning `wysiwyg` (e.g. `wysiwyg-<field>_ifr`); the `!f.id.startsWith('wysiwyg')` filter reliably reaches the non-editor iframe. Re-resolve the selector each time you reach into the frame — a wysiwyg field can mount mid-session and change which iframe a bare `querySelector('iframe')` returns. This applies to the `sek-preview-payload-capture` snippet too: harden its `document.querySelector('iframe')` with the exclusion filter whenever the page under test carries a wysiwyg field.

### Drag-and-Drop (dnd-kit sortable)

The native `drag <src> <dst>` subcommand does **not** reliably drive `@dnd-kit/sortable` lists (this admin UI's section reorder): `@ref` args fail to resolve against the sortable container, and a single drop event is often not enough to trip the sensor's activation constraint. Drive it manually with the `mouse` subcommand, targeting the drag **grip** (the `.cursor-grab` handle icon), not the card body:

```bash
# 1) Read the grip's + target-drop-point's viewport coords via eval
agent-browser eval "(() => {
  const grips = [...document.querySelectorAll('.cursor-grab')];
  const r = i => { const b = grips[i].getBoundingClientRect(); return { x: Math.round(b.x + b.width/2), y: Math.round(b.y + b.height/2) }; };
  return JSON.stringify({ src: r(0), dst: r(2) });  // e.g. drag item 0 past item 2
})()"

# 2) Manual mouse sequence: move to grip, press, several SMALL steps past the
#    target centre (satisfies the activation distance + lets the collision
#    detector re-sort between moves), then release.
agent-browser mouse move 120 200      # grip centre (src)
agent-browser mouse down
agent-browser mouse move 120 240      # 4–5 small steps toward/past the target
agent-browser mouse move 120 280
agent-browser mouse move 120 320
agent-browser mouse move 120 360      # a little PAST the target's centre
agent-browser mouse up
```

Notes:
- **Collapse the dragged item first** when reordering sections in a field-heavy accordion. An expanded section with a long field list pushes its sibling sections' drag grips **off the viewport**, so the grip coords you read via `eval` may be below the fold and the mouse sequence misses. Collapse the section you intend to drag (and ideally its expanded siblings) before reading grip coords, so all grips sit within the viewport.
- Move in **4–5 small steps**, not one jump — dnd-kit's collision detection re-evaluates per pointermove; a single large move can drop on the wrong slot or miss the activation constraint.
- Overshoot slightly **past** the target's centre so the sortable places the dragged item after it.
- Cross-reference lesson `dnd-kit-accessible-name-scope-hazard`: the sortable wrapper spreads `role="button"` and concatenates descendant text, so `getByRole('button', { name })`-style locators match the wrapper, not the grip — address the grip by its `.cursor-grab` class (or a `data-slot`) instead.

### Authentication with State Persistence

```bash
# Login once and save state
agent-browser open https://app.example.com/login
agent-browser snapshot -i
agent-browser fill @e1 "$USERNAME"
agent-browser fill @e2 "$PASSWORD"
agent-browser click @e3
agent-browser wait --url "**/dashboard"
agent-browser state save auth.json

# Reuse in future sessions
agent-browser state load auth.json
agent-browser open https://app.example.com/dashboard
```

### Data Extraction

```bash
agent-browser open https://example.com/products
agent-browser snapshot -i
agent-browser get text @e5           # Get specific element text
agent-browser get text body > page.txt  # Get all page text

# JSON output for parsing
agent-browser snapshot -i --json
agent-browser get text @e1 --json
```

### Parallel Sessions

```bash
agent-browser --session site1 open https://site-a.com
agent-browser --session site2 open https://site-b.com

agent-browser --session site1 snapshot -i
agent-browser --session site2 snapshot -i

agent-browser session list
```

### Visual Browser (Debugging)

```bash
agent-browser --headed open https://example.com
agent-browser highlight @e1          # Highlight element
agent-browser record start demo.webm # Record session
```

### Local Files (PDFs, HTML)

```bash
# Open local files with file:// URLs
agent-browser --allow-file-access open file:///path/to/document.pdf
agent-browser --allow-file-access open file:///path/to/page.html
agent-browser screenshot output.png
```

### iOS Simulator (Mobile Safari)

```bash
# List available iOS simulators
agent-browser device list

# Launch Safari on a specific device
agent-browser -p ios --device "iPhone 16 Pro" open https://example.com

# Same workflow as desktop - snapshot, interact, re-snapshot
agent-browser -p ios snapshot -i
agent-browser -p ios tap @e1          # Tap (alias for click)
agent-browser -p ios fill @e2 "text"
agent-browser -p ios swipe up         # Mobile-specific gesture

# Take screenshot
agent-browser -p ios screenshot mobile.png

# Close session (shuts down simulator)
agent-browser -p ios close
```

**Requirements:** macOS with Xcode, Appium (`npm install -g appium && appium driver install xcuitest`)

**Real devices:** Works with physical iOS devices if pre-configured. Use `--device "<UDID>"` where UDID is from `xcrun xctrace list devices`.

## Ref Lifecycle (Important)

Refs (`@e1`, `@e2`, etc.) are invalidated when the page changes. Always re-snapshot after:

- Clicking links or buttons that navigate
- Form submissions
- Dynamic content loading (dropdowns, modals)

```bash
agent-browser click @e5              # Navigates to new page
agent-browser snapshot -i            # MUST re-snapshot
agent-browser click @e1              # Use new refs
```

## Semantic Locators (Alternative to Refs)

When refs are unavailable or unreliable, use semantic locators:

```bash
agent-browser find text "Sign In" click
agent-browser find label "Email" fill "user@test.com"
agent-browser find role button click --name "Submit"
agent-browser find placeholder "Search" type "query"
agent-browser find testid "submit-btn" click
```

## Deep-Dive Documentation

| Reference | When to Use |
|-----------|-------------|
| [references/commands.md](references/commands.md) | Full command reference with all options |
| [references/snapshot-refs.md](references/snapshot-refs.md) | Ref lifecycle, invalidation rules, troubleshooting |
| [references/session-management.md](references/session-management.md) | Parallel sessions, state persistence, concurrent scraping |
| [references/authentication.md](references/authentication.md) | Login flows, OAuth, 2FA handling, state reuse |
| [references/video-recording.md](references/video-recording.md) | Recording workflows for debugging and documentation |
| [references/proxy-support.md](references/proxy-support.md) | Proxy configuration, geo-testing, rotating proxies |

## Ready-to-Use Templates

| Template | Description |
|----------|-------------|
| [templates/form-automation.sh](templates/form-automation.sh) | Form filling with validation |
| [templates/authenticated-session.sh](templates/authenticated-session.sh) | Login once, reuse state |
| [templates/capture-workflow.sh](templates/capture-workflow.sh) | Content extraction with screenshots |

```bash
./templates/form-automation.sh https://example.com/form
./templates/authenticated-session.sh https://app.example.com/login
./templates/capture-workflow.sh https://example.com ./output
```
