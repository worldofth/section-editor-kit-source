{{-- raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4 --}}
<header class="section_header5 text-color-white"{!! $sekAttr !!}>
  <div class="padding-global">
    <div class="container-large">
      <div class="header5_content">
        <div class="padding-section-large">
          <div class="max-width-medium">
            <div class="margin-bottom margin-small">
              <h1 class="heading-style-h1">{!! sekeditor_text($data['heading'] ?? '') !!}</h1>
            </div>
            <p class="text-size-medium">{!! sekeditor_text($data['description'] ?? '') !!}</p>
            <div class="margin-top margin-medium">
              <div class="button-group">
                <a href="{{ esc_url($data['primary_button_url'] ?? '#') }}" class="button is-alternate w-button">{!! sekeditor_text($data['primary_button_text'] ?? '') !!}</a>
                <a href="{{ esc_url($data['secondary_button_url'] ?? '#') }}" class="button is-secondary is-alternate w-button">{!! sekeditor_text($data['secondary_button_text'] ?? '') !!}</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="header5_background-image-wrapper">
    <div class="image-overlay-layer"></div>
    {!! sage_image($data['background_image'] ?? '', 'full', ['loading' => 'eager', 'alt' => '', 'class' => 'header5_background-image']) !!}
  </div>
</header>
