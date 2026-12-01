@php
  // $sekAttr contract (spec Data Models): '' or ' data-section-id="{escaped-id}"'
  // (leading space included). An explicitly passed-in value wins over the
  // computed default — the __global_wrapper__ recursion below relies on this to
  // force '' on resolved global children even in preview (spec A5).
  $sekAttr = $sekAttr ?? (\SEKEditor\SectionRenderer::isPreviewContext()
      ? ' data-section-id="' . esc_attr($section['id'] ?? '') . '"'
      : '');
@endphp
@if(($section['handle'] ?? '') === '__global_wrapper__')
  @php
    $uniqueId = $section['values']['reference']['unique_id'] ?? null;
    $resolvedSections = [];
    if (!empty($uniqueId)) {
        do_action_ref_array('sekeditor/render_global_section', [&$resolvedSections, $uniqueId]);
    }
  @endphp
  @foreach ($resolvedSections as $resolvedSection)
    @include('partials.sek-section', ['section' => $resolvedSection, 'sekAttr' => ''])
  @endforeach
@elseif(!empty($section['templatePath']) && \SEKEditor\SectionRenderer::isAllowedPath($section['templatePath']) && View::exists($section['templatePath']))
  @include($section['templatePath'], ['data' => $section['values'] ?? [], 'sekAttr' => $sekAttr])
@else
  <div{!! $sekAttr !!} class="sek-preview-error" style="padding: 1rem; margin: 0.5rem 0; border: 2px dashed #e53e3e; color: #e53e3e; font-family: monospace; font-size: 0.875rem;">
    Template "{{ $section['templatePath'] ?? 'missing' }}" not found or disallowed
  </div>
@endif
