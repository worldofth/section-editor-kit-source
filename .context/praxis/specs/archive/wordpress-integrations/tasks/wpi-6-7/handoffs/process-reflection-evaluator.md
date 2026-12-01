# Process Reflection — Evaluator — wpi-6-7

## Browser session friction

### Full-tree snapshot vs -i snapshot for dropdown options

The combobox dropdown (Shortcode tag picker) was not captured by `snapshot -i` (interactive snapshot) — neither when closed nor when open. The listbox options only appeared in the full `snapshot` output (without `-i`). This is consistent with the React Select / Radix combobox pattern used elsewhere in the WCE editor, where the portal-rendered listbox lives outside the normal DOM tree that `-i` traverses.

**Lesson confirmed**: For React comboboxes in the WCE editor, `snapshot` (without `-i`) is required to see open dropdown options. `snapshot -i` sees the combobox trigger but not the open options.

### Section picker Edit link requires visual identification

The wce-config sections list shows Edit/Duplicate/Delete/Usage links but no section handle text in the snapshot — just `[ref=e80]`, `[ref=e84]`, etc. (nth=0 through nth=10). To click the correct Edit link for cta-1, a screenshot + visual counting was needed. The first attempt (clicking `e104` based on wrong row count) landed on the Field Showcase section instead of cta-1.

**Mitigation used**: Screenshot → visual identification → re-navigate → correct ref click. This cost one extra navigation but added no retry overhead to the fixture creation.

### No friction on attribute editor

The `Add attribute` button, `Attribute key` textbox, and `Attribute value` textbox all appeared correctly in `snapshot -i` after the button was clicked. The attribute row appeared immediately without any delay. The fill operations worked first-try.

### Permalink truncation in editor UI

The edit screen displays a truncated permalink: `https://wp-component-editor.dev.tom-hopkins.com/wpi-6-7-evaluato…d-cf7-round-trip/`. Navigating to this truncated URL returns a 404. The actual permalink was retrieved via `wp post get 341 --field=guid`. This is a minor inconvenience but is a known WP admin UI behaviour for long slugs.

### CF7 submission response confirms AJAX handler reached

The "There was an error trying to send your message. Please try again later." response is CF7's own AJAX response (not a WCE error or a network failure). This is correct and expected in the Docker dev environment where SMTP is unconfigured. The same response occurred on the generator run and the independent evaluator run, confirming deterministic behaviour.

## Overall assessment

The browser session ran cleanly. All five scenarios were completed without browser crashes or hard failures. The only friction points were the React combobox snapshot behaviour and the permalink truncation — both known patterns with straightforward workarounds.
