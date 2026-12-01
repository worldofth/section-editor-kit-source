<div class="section_kitchen_sink"{!! $sekAttr !!}>
  <div class="padding-global">
    <div class="container-large">
      <div class="padding-section-large">
        <h1 class="heading-style-h2">Kitchen Sink — Field Type Verification</h1>

        {{-- ── Hidden (CRITICAL: Phase 7 headline test) ── --}}
        <div class="ks-field" data-handle="sectionId">
          <h3>sectionId (hidden)</h3>
          <pre>{{ $data['sectionId'] ?? 'EMPTY' }}</pre>
        </div>

        {{-- ── Text-like scalars ── --}}
        <div class="ks-field" data-handle="ksText">
          <h3>ksText (text)</h3>
          <pre>{{ $data['ksText'] ?? 'EMPTY' }}</pre>
        </div>

        <div class="ks-field" data-handle="ksEmail">
          <h3>ksEmail (email)</h3>
          <pre>{{ $data['ksEmail'] ?? 'EMPTY' }}</pre>
        </div>

        <div class="ks-field" data-handle="ksUrl">
          <h3>ksUrl (url)</h3>
          <pre>{{ $data['ksUrl'] ?? 'EMPTY' }}</pre>
        </div>

        <div class="ks-field" data-handle="ksPassword">
          <h3>ksPassword (password)</h3>
          <pre>{{ $data['ksPassword'] ?? 'EMPTY' }}</pre>
        </div>

        <div class="ks-field" data-handle="ksNumber">
          <h3>ksNumber (number)</h3>
          <pre>{{ $data['ksNumber'] ?? 'EMPTY' }}</pre>
        </div>

        <div class="ks-field" data-handle="ksTextarea">
          <h3>ksTextarea (textarea)</h3>
          <pre>{{ nl2br(e($data['ksTextarea'] ?? '')) ?: 'EMPTY' }}</pre>
        </div>

        <div class="ks-field" data-handle="ksWysiwyg">
          <h3>ksWysiwyg (wysiwyg)</h3>
          {{-- raw: save-sanitizer-backstopped (SectionDataSanitizer wp_kses_post); do not kses -- wpi-6-4 --}}
          <div>{!! sekeditor_text($data['ksWysiwyg'] ?? '') ?: 'EMPTY' !!}</div>
        </div>

        <div class="ks-field" data-handle="ksOembed">
          <h3>ksOembed (oembed)</h3>
          <pre>{{ $data['ksOembed'] ?? 'EMPTY' }}</pre>
        </div>

        {{-- ── Selection scalars ── --}}
        <div class="ks-field" data-handle="ksSelect">
          <h3>ksSelect (select single)</h3>
          <pre>{{ $data['ksSelect'] ?? 'EMPTY' }}</pre>
        </div>

        <div class="ks-field" data-handle="ksSelectMultiple">
          <h3>ksSelectMultiple (select multiple)</h3>
          @php $selectMultiple = is_array($data['ksSelectMultiple'] ?? null) ? $data['ksSelectMultiple'] : []; @endphp
          @if(count($selectMultiple) > 0)
            <ul>
              @foreach($selectMultiple as $item)
                <li>{{ $item }}</li>
              @endforeach
            </ul>
          @else
            <pre>EMPTY</pre>
          @endif
        </div>

        <div class="ks-field" data-handle="ksRadio">
          <h3>ksRadio (radio)</h3>
          <pre>{{ $data['ksRadio'] ?? 'EMPTY' }}</pre>
        </div>

        <div class="ks-field" data-handle="ksCheckbox">
          <h3>ksCheckbox (checkbox)</h3>
          @php $checkboxItems = is_array($data['ksCheckbox'] ?? null) ? $data['ksCheckbox'] : []; @endphp
          @if(count($checkboxItems) > 0)
            <ul>
              @foreach($checkboxItems as $item)
                <li>{{ $item }}</li>
              @endforeach
            </ul>
          @else
            <pre>EMPTY</pre>
          @endif
        </div>

        <div class="ks-field" data-handle="ksSwitch">
          <h3>ksSwitch (switch)</h3>
          <pre>{{ isset($data['ksSwitch']) ? (filter_var($data['ksSwitch'], FILTER_VALIDATE_BOOLEAN) ? 'true' : 'false') : 'EMPTY' }}</pre>
        </div>

        <div class="ks-field" data-handle="ksButtonGroup">
          <h3>ksButtonGroup (button-group)</h3>
          <pre>{{ $data['ksButtonGroup'] ?? 'EMPTY' }}</pre>
        </div>

        {{-- ── Color ── --}}
        <div class="ks-field" data-handle="ksColor">
          <h3>ksColor (color)</h3>
          <pre>{{ $data['ksColor'] ?? 'EMPTY' }}</pre>
          @if(!empty($data['ksColor']))
            <div style="width:32px;height:32px;background:{{ sanitize_hex_color($data['ksColor']) }};border:1px solid #ccc;"></div>
          @endif
        </div>

        {{-- ── Date & Time ── --}}
        <div class="ks-field" data-handle="ksCalendar">
          <h3>ksCalendar (calendar)</h3>
          <pre>{{ $data['ksCalendar'] ?? 'EMPTY' }}</pre>
        </div>

        <div class="ks-field" data-handle="ksDateRange">
          <h3>ksDateRange (date-range) — stored as "start,end"</h3>
          <pre>{{ $data['ksDateRange'] ?? 'EMPTY' }}</pre>
        </div>

        <div class="ks-field" data-handle="ksTime">
          <h3>ksTime (time)</h3>
          <pre>{{ $data['ksTime'] ?? 'EMPTY' }}</pre>
        </div>

        <div class="ks-field" data-handle="ksDatetime">
          <h3>ksDatetime (datetime)</h3>
          <pre>{{ $data['ksDatetime'] ?? 'EMPTY' }}</pre>
        </div>

        {{-- ── Range sliders ── --}}
        <div class="ks-field" data-handle="ksRangeSingle">
          <h3>ksRangeSingle (range single) — stored as number string</h3>
          <pre>{{ $data['ksRangeSingle'] ?? 'EMPTY' }}</pre>
        </div>

        <div class="ks-field" data-handle="ksRangeDual">
          <h3>ksRangeDual (range dual) — stored as "min,max"</h3>
          <pre>{{ $data['ksRangeDual'] ?? 'EMPTY' }}</pre>
        </div>

        {{-- ── Icon ── --}}
        <div class="ks-field" data-handle="ksIcon">
          <h3>ksIcon (icon)</h3>
          <pre>{{ $data['ksIcon'] ?? 'EMPTY' }}</pre>
        </div>

        {{-- ── Media ── --}}
        <div class="ks-field" data-handle="ksImage">
          <h3>ksImage (image)</h3>
          @if(!empty($data['ksImage']))
            {!! sage_image($data['ksImage'], 'thumbnail', ['class' => 'ks-image']) !!}
          @else
            <pre>EMPTY</pre>
          @endif
        </div>

        <div class="ks-field" data-handle="ksFile">
          <h3>ksFile (file) — attachment object {id, url, filename, mime}</h3>
          @php $ksFile = is_array($data['ksFile'] ?? null) ? $data['ksFile'] : null; @endphp
          @if($ksFile)
            <pre>id: {{ $ksFile['id'] ?? '' }}, url: {{ $ksFile['url'] ?? '' }}</pre>
          @else
            <pre>EMPTY</pre>
          @endif
        </div>

        <div class="ks-field" data-handle="ksGallery">
          <h3>ksGallery (gallery) — array of attachment objects {id, url, alt, thumbnail}</h3>
          @php $galleryItems = is_array($data['ksGallery'] ?? null) ? $data['ksGallery'] : []; @endphp
          @if(count($galleryItems) > 0)
            <ul>
              @foreach($galleryItems as $attachment)
                <li>id: {{ $attachment['id'] ?? '' }}, url: {{ $attachment['url'] ?? '' }}</li>
              @endforeach
            </ul>
          @else
            <pre>EMPTY</pre>
          @endif
        </div>

        {{-- ── Compound fields ── --}}
        <div class="ks-field" data-handle="ksLink">
          <h3>ksLink (link) — {label, type, url, page, pageTitle, anchor, target}</h3>
          @php $ksLink = is_array($data['ksLink'] ?? null) ? $data['ksLink'] : null; @endphp
          @if($ksLink)
            <pre>type: {{ $ksLink['type'] ?? '' }}, url: {{ $ksLink['url'] ?? '' }}, label: {{ $ksLink['label'] ?? '' }}</pre>
            @if(!empty($ksLink['url']))
              <a href="{{ esc_url($ksLink['url']) }}" target="{{ $ksLink['target'] ?? '_self' }}">{{ $ksLink['label'] ?: $ksLink['url'] }}</a>
            @endif
          @else
            <pre>EMPTY</pre>
          @endif
        </div>

        <div class="ks-field" data-handle="ksAddress">
          <h3>ksAddress (address) — {formatted, lat, lng, placeId}</h3>
          @php $ksAddress = is_array($data['ksAddress'] ?? null) ? $data['ksAddress'] : null; @endphp
          @if($ksAddress)
            <pre>formatted: {{ $ksAddress['formatted'] ?? '' }}, lat: {{ $ksAddress['lat'] ?? '' }}, lng: {{ $ksAddress['lng'] ?? '' }}</pre>
          @else
            <pre>EMPTY</pre>
          @endif
        </div>

        <div class="ks-field" data-handle="ksMap">
          <h3>ksMap (map) — {lat, lng, address}</h3>
          @php $ksMap = is_array($data['ksMap'] ?? null) ? $data['ksMap'] : null; @endphp
          @if($ksMap)
            <pre>lat: {{ $ksMap['lat'] ?? '' }}, lng: {{ $ksMap['lng'] ?? '' }}, address: {{ $ksMap['address'] ?? '' }}</pre>
          @else
            <pre>EMPTY</pre>
          @endif
        </div>

        <div class="ks-field" data-handle="ksLocation">
          <h3>ksLocation (location) — {formatted, lat, lng, placeId}</h3>
          @php $ksLocation = is_array($data['ksLocation'] ?? null) ? $data['ksLocation'] : null; @endphp
          @if($ksLocation)
            <pre>formatted: {{ $ksLocation['formatted'] ?? '' }}, lat: {{ $ksLocation['lat'] ?? '' }}, lng: {{ $ksLocation['lng'] ?? '' }}</pre>
          @else
            <pre>EMPTY</pre>
          @endif
        </div>

        <div class="ks-field" data-handle="ksBlockPadding">
          <h3>ksBlockPadding (block-padding) — [{breakpoint, start, end}]</h3>
          @php $bpEntries = is_array($data['ksBlockPadding'] ?? null) ? $data['ksBlockPadding'] : []; @endphp
          @if(count($bpEntries) > 0)
            <ul>
              @foreach($bpEntries as $bpEntry)
                <li>{{ $bpEntry['breakpoint'] ?? '' }}: {{ $bpEntry['start'] ?? '' }} / {{ $bpEntry['end'] ?? '' }}</li>
              @endforeach
            </ul>
          @else
            <pre>EMPTY</pre>
          @endif
        </div>

        {{-- ── Repeater ── --}}
        <div class="ks-field" data-handle="ksRepeater">
          <h3>ksRepeater (repeater) — array of rows with {id, handle, platform, url}</h3>
          @php $repeaterRows = is_array($data['ksRepeater'] ?? null) ? $data['ksRepeater'] : []; @endphp
          @if(count($repeaterRows) > 0)
            <ul>
              @foreach($repeaterRows as $row)
                <li>platform: {{ $row['platform'] ?? '' }}, url: {{ $row['url'] ?? '' }}</li>
              @endforeach
            </ul>
          @else
            <pre>EMPTY</pre>
          @endif
        </div>

        {{-- ── Tabs container (inner fields nested under tab handle keys) ── --}}
        <div class="ks-field" data-handle="ksTabs">
          <h3>ksTabs (tabs container) — inner fields at $data['ksTabs']['tabHandle']['fieldHandle']</h3>
          @php
            $ksTabs = is_array($data['ksTabs'] ?? null) ? $data['ksTabs'] : [];
            $tabOne = is_array($ksTabs['tabOne'] ?? null) ? $ksTabs['tabOne'] : [];
            $tabTwo = is_array($ksTabs['tabTwo'] ?? null) ? $ksTabs['tabTwo'] : [];
          @endphp
          <div>
            <strong>Tab One:</strong>
            <pre>tabOneHeading: {{ $tabOne['tabOneHeading'] ?? 'EMPTY' }}, tabOneNumber: {{ $tabOne['tabOneNumber'] ?? 'EMPTY' }}</pre>
          </div>
          <div>
            <strong>Tab Two:</strong>
            <pre>tabTwoColor: {{ $tabTwo['tabTwoColor'] ?? 'EMPTY' }}, tabTwoSwitch: {{ isset($tabTwo['tabTwoSwitch']) ? ($tabTwo['tabTwoSwitch'] ? 'true' : 'false') : 'EMPTY' }}</pre>
          </div>
        </div>

        {{-- ── Sections field ── --}}
        <div class="ks-field" data-handle="ksSections">
          <h3>ksSections (sections) — array of section handles</h3>
          @php $ksSections = is_array($data['ksSections'] ?? null) ? $data['ksSections'] : []; @endphp
          @if(count($ksSections) > 0)
            <ul>
              @foreach($ksSections as $section)
                <li>
                  <dl>
                    <dt>handle</dt>
                    <dd>{{ $section['handle'] }}</dd>
                    <dt>values</dt>
                    <dd><?php dump($section['values']) ?></dd>
                  </dl>
                </li>
              @endforeach
            </ul>
          @else
            <pre>EMPTY</pre>
          @endif
        </div>

        {{-- ── Children + child-section round-trip ── --}}
        <div class="ks-field" data-handle="ksChildren">
          <h3>ksChildren (children with inline child-section) — Section[] each with values.itemTitle etc.</h3>
          @php $ksChildren = is_array($data['ksChildren'] ?? null) ? $data['ksChildren'] : []; @endphp
          @if(count($ksChildren) > 0)
            @foreach($ksChildren as $child)
              <div class="ks-child-item">
                <pre>itemTitle: {{ $child['values']['itemTitle'] ?? 'EMPTY' }}, itemDescription: {{ $child['values']['itemDescription'] ?? 'EMPTY' }}</pre>
                @if(!empty($child['values']['itemImage']))
                  {!! sage_image($child['values']['itemImage'], 'thumbnail', ['class' => 'ks-child-image']) !!}
                @endif
              </div>
            @endforeach
          @else
            <pre>EMPTY</pre>
          @endif
        </div>

      </div>
    </div>
  </div>
</div>
<aside class="ks-widget-root"{!! $sekAttr !!}>
  <div class="js-sek-widget">
    <div class="ks-widget-slide">Slide 1 — static demo content</div>
    <div class="ks-widget-slide">Slide 2 — static demo content</div>
    <div class="ks-widget-slide">Slide 3 — static demo content</div>
    <button type="button" class="ks-widget-prev">Prev</button>
    <button type="button" class="ks-widget-next">Next</button>
    <p>Measured width: <span data-sek-measure>EMPTY</span>px</p>
  </div>
</aside>
