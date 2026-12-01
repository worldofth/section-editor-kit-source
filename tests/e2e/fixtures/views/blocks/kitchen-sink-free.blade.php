{{-- Kitchen-sink (free) section template — used by automated-e2e-tests Phase 7.

  This template is rendered by SectionRenderer / PreviewController via the
  standard section pipeline (POST /sekeditor-preview/{postId}/fragments).  The fields
  defined in tests/e2e/fixtures/sections/kitchen-sink-free.yaml are passed
  through as $data:

    - heading      (text)
    - body_text    (textarea)
    - button_label (text)

  We render two surfaces:

  1. A minimal human-readable HTML representation so the published preview
     looks like a real section render (heading, body, button label).
  2. The data-dump partial — emits a `<div class="test-data-dump"
     data-test-data="{json}">` element the kitchen-sink Layer-3 assertions
     parse via getAttribute('data-test-data').

  Layer-3 readback discipline (per spec):
  - Chain 4's published-fragment assertion JSON.parses the data-test-data
    payload and asserts on heading / body_text / button_label.
  - Chain 5's globals-render assertion expects ONE data-test-data element
    per global ref on the page (currently scoped to Chain 4's single use).
--}}
<section class="sek-kitchen-sink-free"{!! $sekAttr !!}>
    @if (!empty($data['heading']))
        <h2 class="sek-kitchen-sink-free__heading">{{ $data['heading'] }}</h2>
    @endif

    @if (!empty($data['body_text']))
        <div class="sek-kitchen-sink-free__body">{{ $data['body_text'] }}</div>
    @endif

    @if (!empty($data['button_label']))
        <button type="button" class="sek-kitchen-sink-free__cta">{{ $data['button_label'] }}</button>
    @endif

    @include('blocks._test-data-dump', ['data' => $data])
</section>
