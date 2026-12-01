{{-- raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4 --}}
<section class="section_layout3"{!! $sekAttr !!}>
  <div class="padding-global">
    <div class="container-large">
      <div class="padding-section-large">
        <div class="layout3_component">
          <div class="w-layout-grid layout3_content">
            <div class="layout3_content-left">
              <div class="margin-bottom margin-small">
                <h2 class="heading-style-h3">{!! sekeditor_text($data['heading'] ?? '') !!}</h2>
              </div>
              <p class="text-size-medium">{!! sekeditor_text($data['description'] ?? '') !!}</p>
            </div>
            <div class="layout3_image-wrapper">
              {!! sage_image($data['image'] ?? '', 'full', ['class' => 'layout3_image', 'loading' => 'lazy']) !!}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
