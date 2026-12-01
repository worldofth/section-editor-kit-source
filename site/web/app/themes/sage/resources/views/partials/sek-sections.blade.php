<div data-sek-sections>
  @foreach ($sections as $section)
    @include('partials.sek-section', ['section' => $section])
  @endforeach
</div>
