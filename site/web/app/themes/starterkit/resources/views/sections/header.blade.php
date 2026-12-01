<header class="banner bg-white shadow-xxsmall">
  <div class="flex items-center justify-between px-6 py-3">
    <a class="brand text-lg font-semibold text-gray-900 no-underline" href="{{ home_url('/') }}">
      {!! $siteName !!}
    </a>

    @if (has_nav_menu('primary_navigation'))
      <nav class="nav-primary" aria-label="{{ wp_get_nav_menu_name('primary_navigation') }}">
        {!! wp_nav_menu(['theme_location' => 'primary_navigation', 'menu_class' => 'nav flex items-center gap-6 list-none m-0 p-0', 'container' => false, 'echo' => false]) !!}
      </nav>
    @endif
  </div>
</header>
