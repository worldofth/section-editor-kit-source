# Browser road-test evidence — ds-9.5-3

Recorded on the main thread with `agent-browser`, per the task's Step 6
instruction (a dispatched subagent auto-denies `agent-browser`, so this
evidence was produced directly, not by a background Task).

Server: `cd docs-site && npm run preview -- --port 4321` (built output from
`npm run build`, Step 5). Confirmed serving via `curl -sI
http://localhost:4321/core-concepts/handles-and-blade/` → `HTTP/1.1 200 OK`
before driving the browser.

## 1. Determinism setup

```
agent-browser close
agent-browser set media reduced-motion
```

Both succeeded (`✓ Browser closed`, `✓ Done`) before any navigation.

## 2. Open a converted page — `/core-concepts/handles-and-blade/`

```
agent-browser open http://localhost:4321/core-concepts/handles-and-blade/
agent-browser snapshot -i
```

Snapshot confirms both tabs render with the correct labels and the PHP panel
is active by default:

```
- tab "PHP" [ref=e48] [selected]
- tab "Blade" [ref=e49]
```

Screenshot: `handoffs/screenshots/01-handles-blade-php-default.png`.

**Outcome: PASS** — tabs render with `PHP` + `Blade` labels; PHP is the
default active panel (index 0, matching `<TabItem label="PHP">` authored
first).

## 3. Click the Blade tab and read localStorage

```
agent-browser click @e49
agent-browser snapshot -i
```

Post-click snapshot:

```
- tab "PHP" [ref=e48]
- tab "Blade" [ref=e49] [selected]
```

localStorage read:

```
agent-browser eval "localStorage.getItem('starlight-synced-tabs__theme-lang')"
→ "Blade"
```

Screenshot: `handoffs/screenshots/02-handles-blade-blade-active.png`.

**Outcome: PASS** — clicking Blade flips `aria-selected` to the Blade tab and
persists `"Blade"` under the exact storage key predicted in Step 1's
source-verification (`starlight-synced-tabs__theme-lang`).

## 4. Navigate to the other converted page — cross-page sync

```
agent-browser open http://localhost:4321/getting-started/your-first-section/
agent-browser snapshot -i
```

```
- tab "PHP" [ref=e53]
- tab "Blade" [ref=e54] [selected]
```

Screenshot: `handoffs/screenshots/03-first-section-blade-synced.png`.

**Outcome: PASS** — the second converted page opens with its Blade tab
already active, purely from the shared `localStorage` key written by the
first page's tab click (no re-click performed on this page before the
snapshot). This confirms site-wide sync via the shared `syncKey="theme-lang"`
and identical `PHP`/`Blade` labels across both pages.

## 5. Determinism — two captures of the same unchanged state

```
agent-browser screenshot .../screenshots/04-determinism-run1.png
agent-browser screenshot .../screenshots/04-determinism-run2.png
md5sum .../04-determinism-run1.png .../04-determinism-run2.png
```

```
09a73b399633575fe7a4545ce89e5c5f  04-determinism-run1.png
09a73b399633575fe7a4545ce89e5c5f  04-determinism-run2.png
```

**Outcome: PASS** — identical md5 hashes; no motion/flicker/nondeterminism
between the two captures of the same page state (reduced-motion was set
before any navigation in step 1).

## Cleanup

```
agent-browser close
kill <preview-server-pid>
curl -s -o /dev/null -w "%{http_code}" http://localhost:4321/ --max-time 2
→ (connection refused / empty; curl printed 000)
```

Confirmed the preview server's port no longer answers (`HTTP:000` /
connection refused) after the kill — checked by probing the port directly,
not by `pgrep` matching the probe command's own line.

## Summary

All five road-test steps passed:

1. Tabs render with `PHP`/`Blade` labels, PHP default-active — PASS
2. Blade-tab click flips the panel and writes `starlight-synced-tabs__theme-lang = "Blade"` — PASS
3. Cross-page sync: second page opens on Blade without a re-click — PASS
4. Determinism: two captures, equal md5 — PASS

No step required a fallback or produced un-producible evidence.
