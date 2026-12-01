{{--
  Template Name: Relume CSS Test
--}}

@extends('layouts.app')

@section('content')
  <div style="padding: 2rem 0;">
    <div class="padding-global">
      <div class="container-large">
        <h2 style="margin-bottom: 2rem; font-size: 1.5rem; font-weight: bold; border-bottom: 2px solid #000; padding-bottom: 0.5rem;">Relume CSS Test Page</h2>
        <p style="margin-bottom: 2rem; color: #666;">This page verifies that Relume/Webflow CSS classes render correctly after Tailwind 4 integration. Classes are categorized by type. Each section shows the class names being tested.</p>
      </div>
    </div>
  </div>

  {{-- ===== Section 1: Global Layout Utilities ===== --}}
  <div style="background-color: #f5f5f5; padding: 1rem 0;">
    <div class="padding-global">
      <div class="container-large">
        <h3 style="font-size: 1.25rem; font-weight: bold; margin-bottom: 0.5rem;">1. Global Layout Utilities</h3>
        <code style="font-size: 0.875rem; color: #666;">.padding-global, .container-large, .padding-section-large</code>
      </div>
    </div>
  </div>
  <div class="padding-global" style="background-color: #e0f0ff;">
    <div class="container-large" style="background-color: #fff; border: 2px dashed #3b82f6;">
      <div class="padding-section-large" style="background-color: rgba(59, 130, 246, 0.1);">
        <p>This content is inside <code>.padding-global > .container-large > .padding-section-large</code>. The blue dashed border shows the container, the light blue fill shows the section padding area.</p>
      </div>
    </div>
  </div>

  {{-- ===== Section 2: Content Width ===== --}}
  <div style="background-color: #f5f5f5; padding: 1rem 0;">
    <div class="padding-global">
      <div class="container-large">
        <h3 style="font-size: 1.25rem; font-weight: bold; margin-bottom: 0.5rem;">2. Content Width</h3>
        <code style="font-size: 0.875rem; color: #666;">.max-width-medium</code>
      </div>
    </div>
  </div>
  <div class="padding-global">
    <div class="container-large" style="padding: 2rem 0;">
      <div class="max-width-medium" style="background-color: #fef3c7; border: 2px dashed #d97706; padding: 1rem;">
        <p>This text is constrained by <code>.max-width-medium</code> (max-width: 35rem / 560px). It should not stretch to full width.</p>
      </div>
    </div>
  </div>

  {{-- ===== Section 3: Typography ===== --}}
  <div style="background-color: #f5f5f5; padding: 1rem 0;">
    <div class="padding-global">
      <div class="container-large">
        <h3 style="font-size: 1.25rem; font-weight: bold; margin-bottom: 0.5rem;">3. Typography Styles</h3>
        <code style="font-size: 0.875rem; color: #666;">.heading-style-h1, .heading-style-h2, .heading-style-h3, .heading-style-h6, .text-size-medium</code>
      </div>
    </div>
  </div>
  <div class="padding-global">
    <div class="container-large" style="padding: 2rem 0;">
      <h1 class="heading-style-h1">Heading Style H1</h1>
      <h2 class="heading-style-h2" style="margin-top: 1rem;">Heading Style H2</h2>
      <h3 class="heading-style-h3" style="margin-top: 1rem;">Heading Style H3</h3>
      <h6 class="heading-style-h6" style="margin-top: 1rem;">Heading Style H6</h6>
      <p class="text-size-medium" style="margin-top: 1rem;">This paragraph uses <code>.text-size-medium</code> for body text sizing (1rem / 1.125rem at md).</p>
    </div>
  </div>

  {{-- ===== Section 4: Spacing Utilities ===== --}}
  <div style="background-color: #f5f5f5; padding: 1rem 0;">
    <div class="padding-global">
      <div class="container-large">
        <h3 style="font-size: 1.25rem; font-weight: bold; margin-bottom: 0.5rem;">4. Spacing Utilities</h3>
        <code style="font-size: 0.875rem; color: #666;">.margin-bottom.margin-small, .margin-bottom.margin-medium, .margin-bottom.margin-xxlarge, .margin-top.margin-medium</code>
      </div>
    </div>
  </div>
  <div class="padding-global">
    <div class="container-large" style="padding: 2rem 0;">
      <div style="background-color: #ecfdf5; border: 1px solid #059669; padding: 0.5rem;">
        <div class="margin-bottom margin-small" style="background-color: #d1fae5; padding: 0.5rem;">margin-bottom margin-small (1rem)</div>
      </div>
      <div style="background-color: #ecfdf5; border: 1px solid #059669; padding: 0.5rem; margin-top: 0.5rem;">
        <div class="margin-bottom margin-medium" style="background-color: #d1fae5; padding: 0.5rem;">margin-bottom margin-medium (1.5rem)</div>
      </div>
      <div style="background-color: #ecfdf5; border: 1px solid #059669; padding: 0.5rem; margin-top: 0.5rem;">
        <div class="margin-bottom margin-xxlarge" style="background-color: #d1fae5; padding: 0.5rem;">margin-bottom margin-xxlarge (4rem)</div>
      </div>
      <div style="background-color: #fef3f2; border: 1px solid #dc2626; padding: 0.5rem; margin-top: 0.5rem;">
        <div class="margin-top margin-medium" style="background-color: #fee2e2; padding: 0.5rem;">margin-top margin-medium (1.5rem)</div>
      </div>
    </div>
  </div>

  {{-- ===== Section 5: Buttons ===== --}}
  <div style="background-color: #f5f5f5; padding: 1rem 0;">
    <div class="padding-global">
      <div class="container-large">
        <h3 style="font-size: 1.25rem; font-weight: bold; margin-bottom: 0.5rem;">5. Button Classes</h3>
        <code style="font-size: 0.875rem; color: #666;">.button-group, .button, .w-button, .is-secondary, .is-alternate</code>
      </div>
    </div>
  </div>
  <div class="padding-global">
    <div class="container-large" style="padding: 2rem 0;">
      <p style="margin-bottom: 1rem; font-weight: bold;">Default buttons:</p>
      <div class="button-group">
        <a href="#" class="button w-button">Primary Button</a>
        <a href="#" class="button is-secondary w-button">Secondary Button</a>
      </div>
      <p style="margin-top: 2rem; margin-bottom: 1rem; font-weight: bold;">Alternate buttons (on dark background):</p>
      <div style="background-color: #000; padding: 2rem;">
        <div class="button-group">
          <a href="#" class="button is-alternate w-button">Alternate Primary</a>
          <a href="#" class="button is-secondary is-alternate w-button">Alternate Secondary</a>
        </div>
      </div>
    </div>
  </div>

  {{-- ===== Section 6: Layout Grid ===== --}}
  <div style="background-color: #f5f5f5; padding: 1rem 0;">
    <div class="padding-global">
      <div class="container-large">
        <h3 style="font-size: 1.25rem; font-weight: bold; margin-bottom: 0.5rem;">6. Layout Grid</h3>
        <code style="font-size: 0.875rem; color: #666;">.w-layout-grid</code>
      </div>
    </div>
  </div>
  <div class="padding-global">
    <div class="container-large" style="padding: 2rem 0;">
      <div class="w-layout-grid">
        <div style="background-color: #e0e7ff; border: 2px dashed #6366f1; padding: 2rem; text-align: center;">Grid Column 1</div>
        <div style="background-color: #e0e7ff; border: 2px dashed #6366f1; padding: 2rem; text-align: center;">Grid Column 2</div>
      </div>
    </div>
  </div>

  {{-- ===== Section 7: Color & Overlay ===== --}}
  <div style="background-color: #f5f5f5; padding: 1rem 0;">
    <div class="padding-global">
      <div class="container-large">
        <h3 style="font-size: 1.25rem; font-weight: bold; margin-bottom: 0.5rem;">7. Color & Overlay</h3>
        <code style="font-size: 0.875rem; color: #666;">.text-color-white, .image-overlay-layer</code>
      </div>
    </div>
  </div>
  <div class="padding-global">
    <div class="container-large" style="padding: 2rem 0;">
      <div style="position: relative; height: 200px; background-color: #1e3a5f;">
        <div class="image-overlay-layer"></div>
        <div style="position: relative; z-index: 2; padding: 2rem;">
          <p class="text-color-white">This white text sits above the <code style="color: #fff;">.image-overlay-layer</code> (50% black overlay).</p>
        </div>
      </div>
    </div>
  </div>

  {{-- ===== Section 8: Rich Text ===== --}}
  <div style="background-color: #f5f5f5; padding: 1rem 0;">
    <div class="padding-global">
      <div class="container-large">
        <h3 style="font-size: 1.25rem; font-weight: bold; margin-bottom: 0.5rem;">8. Rich Text</h3>
        <code style="font-size: 0.875rem; color: #666;">.text-rich-text, .w-richtext</code>
      </div>
    </div>
  </div>
  <div class="padding-global">
    <div class="container-large" style="padding: 2rem 0;">
      <div class="text-rich-text w-richtext">
        <p>First paragraph of rich text. Each paragraph should have spacing below it.</p>
        <p>Second paragraph of rich text. The bottom margin creates visual separation between paragraphs.</p>
        <p>Third paragraph. The last paragraph should not have extra bottom margin.</p>
      </div>
    </div>
  </div>

  {{-- ===== Section 9: Full Block - Header 5 ===== --}}
  <div style="background-color: #f5f5f5; padding: 1rem 0;">
    <div class="padding-global">
      <div class="container-large">
        <h3 style="font-size: 1.25rem; font-weight: bold; margin-bottom: 0.5rem;">9. Full Block: Header 5</h3>
        <code style="font-size: 0.875rem; color: #666;">.section_header5, .header5_content, .header5_background-image-wrapper, .header5_background-image</code>
      </div>
    </div>
  </div>
  @include('blocks.header-5', ['data' => []])

  {{-- ===== Section 10: Full Block - CTA 1 ===== --}}
  <div style="background-color: #f5f5f5; padding: 1rem 0;">
    <div class="padding-global">
      <div class="container-large">
        <h3 style="font-size: 1.25rem; font-weight: bold; margin-bottom: 0.5rem;">10. Full Block: CTA 1</h3>
        <code style="font-size: 0.875rem; color: #666;">.section_cta1, .cta1_component, .cta1_content, .cta1_content-left, .cta1_image-wrapper, .cta1_image</code>
      </div>
    </div>
  </div>
  @include('blocks.cta-1', ['data' => []])

  {{-- ===== Section 11: Full Block - Content 22 ===== --}}
  <div style="background-color: #f5f5f5; padding: 1rem 0;">
    <div class="padding-global">
      <div class="container-large">
        <h3 style="font-size: 1.25rem; font-weight: bold; margin-bottom: 0.5rem;">11. Full Block: Content 22</h3>
        <code style="font-size: 0.875rem; color: #666;">.section_content22, .content22_component, .content22_content-wrapper, .content22_content-left, .content22_content-right, .content22_metatag-list, .content22_metatag-item</code>
      </div>
    </div>
  </div>
  @include('blocks.content-22', ['data' => []])

  {{-- ===== Section 12: Full Block - Feature Layout 3 ===== --}}
  <div style="background-color: #f5f5f5; padding: 1rem 0;">
    <div class="padding-global">
      <div class="container-large">
        <h3 style="font-size: 1.25rem; font-weight: bold; margin-bottom: 0.5rem;">12. Full Block: Feature Layout 3</h3>
        <code style="font-size: 0.875rem; color: #666;">.section_layout3, .layout3_component, .layout3_content, .layout3_content-left, .layout3_image-wrapper, .layout3_image</code>
      </div>
    </div>
  </div>
  @include('blocks.feature-layout-3', ['data' => []])

@endsection
