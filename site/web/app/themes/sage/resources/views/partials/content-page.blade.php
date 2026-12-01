@php($sek = $_sekeditor_data ?? sekeditor()->getData(get_the_ID()))
@php($contentTab = $sek['page_tabs']['content_tab'] ?? [])
@php($settingsTab = $sek['page_tabs']['settings_tab'] ?? [])
@php($sections = $contentTab['content'] ?? [])
@php($bgColor = $settingsTab['bg_color'] ?? '')

@if (!empty($sections) || isset($_sekeditor_data))
  <div class="{{ $bgColor }}">
    @include('partials.sek-sections', ['sections' => $sections])
  </div>
@else
  @php(the_content())
@endif

@if ($pagination())
  <nav class="page-nav" aria-label="Page">
    {!! $pagination !!}
  </nav>
@endif
