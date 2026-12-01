# Process Reflection — Evaluator, wpi-6-4 (iteration 1)

## What went well

### Evaluator independence on browser testing

Rather than trusting the generator's screenshot evidence alone, the evaluator re-ran all three browser scenarios independently. This confirmed:

1. The premium CF7 form still renders post-eval (not a timing artifact)
2. The functional submission still hits CF7's AJAX handler and returns a processable response
3. The free site still renders the CF7 form

The generator's evidence and the evaluator's independent re-run are in complete agreement. That agreement is meaningful — it rules out test flakiness or environment drift between generator run and eval.

### DOM eval complementing snapshot

The accessibility-tree snapshot shows interactive refs (`textbox "Your name"`, etc.) but cannot directly confirm `<form` HTML presence — screen readers expose input roles, not the wrapping `<form` element. Using `agent-browser eval "document.querySelectorAll('form').length..."` gave direct DOM evidence that `<form` elements exist. This is the correct verification pattern for the wce_text fix's core claim.

### Security review of compose helper

The escaping discipline check (3c) went beyond confirming function calls exist — it confirmed the actual pattern: `sanitize_key($key) . '="' . esc_attr((string) $val) . '"'`. Both sanitization functions are applied at the composition step, before the shortcode string is passed to `do_shortcode`. No raw interpolation of user-controlled values occurs.

## What was awkward

### CF7 response in accessibility tree

The CF7 response div has `aria-hidden="true"` so it doesn't appear in the accessibility snapshot. The response was only accessible via DOM query (`agent-browser get text "div.wpcf7-response-output"`), which hit a strict-mode violation because two `.wpcf7-response-output` divs exist on the page (two forms). The error message itself contained the response text (`There was an error trying...`), which was sufficient evidence — but the approach of "get text by selector" is fragile when multiple CF7 forms share the same response container class.

For future CF7 functional submission tests on pages with multiple forms, scope the selector more specifically (e.g., `:first-of-type`) or use `eval` to retrieve the first non-empty response container.

### Testdox count discrepancy

The prompt specified 11 expected methods (5 pre-existing + 6 new). The actual output showed 12 (5 pre-existing + 7 new — one extra `test_wce_text_omits_close_tag_when_content_absent`). This is purely additive and a coverage improvement, but it surfaced a minor prompt spec drift vs. implementation: the prompt's 6-new-method list doesn't include the self-closing shortcode test. The evaluator correctly classified it as a surplus rather than a defect.

## D3 classification note

D3 (PHP 8.2 array-cast deviation) was marked `pre_approved: false` by the generator. The evaluator assessed this independently: the old behaviour (`(string) $array === 'Array'` with a suppressable E_NOTICE) relied on PHP 5.x/7.x semantics that PHP 8.x breaks with a fatal `TypeError`. The generator's implementation (`return ''` for arrays without `tag`) is strictly correct for the target runtime and aligns with the spec's intent (document the fallthrough path). No iteration is warranted.
