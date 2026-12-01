<div class="sek-missing" style="max-width:48rem;margin:3rem auto;padding:1.5rem;border:1px solid currentColor;border-radius:0.5rem;">
  <p style="margin:0;">
    {{ __('This page needs Section Editor Kit. Its sections cannot be shown until the plugin is installed and active.', 'starterkit') }}
    @if (current_user_can('activate_plugins'))
      <a href="{{ \App\starterkit_download_url() }}">{{ __('Download the plugin', 'starterkit') }}</a>
    @endif
  </p>
</div>
