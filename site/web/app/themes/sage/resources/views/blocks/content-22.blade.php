{{-- raw sekeditor_text() sinks below are deliberate: save-time SectionDataSanitizer already neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4 --}}
<section class="section_content22"{!! $sekAttr !!}>
  <div class="padding-global">
    <div class="container-large">
      <div class="padding-section-large">
        <div class="content22_component">
          <div class="w-layout-grid content22_content-wrapper">
            <div class="content22_content-left">
              <h2 class="heading-style-h3">{!! sekeditor_text($data['heading'] ?? '') !!}</h2>
            </div>
            <div class="content22_content-right">
              <div class="margin-bottom margin-xxlarge">
                <div class="text-rich-text w-richtext">
                  {!! sekeditor_text($data['content'] ?? '') !!}
                </div>
              </div>
              <div class="content22_metatag-list">
                @php
                  $metaTags = is_array($data['meta_tags'] ?? null) ? $data['meta_tags'] : [];
                @endphp
                @foreach($metaTags as $entry)
                  <div class="content22_metatag-item">
                    <h3 class="heading-style-h6">{!! sekeditor_text($entry['values']['label'] ?? '') !!}</h3>
                    <div>{!! sekeditor_text($entry['values']['value'] ?? '') !!}</div>
                  </div>
                @endforeach
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
