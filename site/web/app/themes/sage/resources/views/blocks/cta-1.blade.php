{{-- raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4 --}}
<section class="section_cta1"{!! $sekAttr !!}>
  <div class="padding-global">
    <div class="container-large">
      <div class="padding-section-large">
        <div class="cta1_component">
          <div class="w-layout-grid cta1_content">
            <div class="cta1_content-left">
              <div class="margin-bottom margin-small">
                <h2 class="heading-style-h2">{!! sekeditor_text($data['heading'] ?? '') !!}</h2>
              </div>
              <p class="text-size-medium">{!! sekeditor_text($data['description'] ?? '') !!}</p>
              <div class="margin-top margin-medium">
                <div class="button-group">
                  <a href="{{ esc_url($data['primary_button_url'] ?? '#') }}" class="button w-button">{!! sekeditor_text($data['primary_button_text'] ?? '') !!}</a>
                  <a href="{{ esc_url($data['secondary_button_url'] ?? '#') }}" class="button is-secondary w-button">{!! sekeditor_text($data['secondary_button_text'] ?? '') !!}</a>
                </div>
              </div>
            </div>
            <div class="cta1_image-wrapper">
              {!! sage_image($data['image'] ?? '', 'full', ['class' => 'cta1_image', 'loading' => 'lazy']) !!}
            </div>
          </div>
          {!! sekeditor_text($data['cta_shortcode'] ?? '') !!}
        </div>
      </div>
    </div>
  </div>
</section>
