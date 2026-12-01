@if (! function_exists('sekeditor'))
  @include('partials.sek-missing')
@else
  @php($sek = $_sekeditor_data ?? sekeditor()->getData(get_the_ID()))
  @php($contentTab = $sek['page_tabs']['content_tab'] ?? [])
  @php($sections = $contentTab['content'] ?? [])

  @if (!empty($sections) || isset($_sekeditor_data))
    @include('partials.sek-sections', ['sections' => $sections])
  @else
    @php(the_content())
  @endif
@endif

@if ($pagination())
  <nav class="page-nav" aria-label="Page">
    {!! $pagination !!}
  </nav>
@endif
