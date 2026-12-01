<?php
// pds-4-3a state dump (free site). Same fields as the pds-4-3 bracket, plus
// sek_* option names, post totals per type, and the uploads file count.
global $wpdb;
$out = [];
$out[] = 'active_template=' . get_option('template');
$out[] = 'active_stylesheet=' . get_option('stylesheet');
$out[] = 'twentytwentyone_installed=' . (wp_get_theme('twentytwentyone')->exists() ? 'yes' : 'no');
foreach ($wpdb->get_results("SELECT meta_value, COUNT(*) c FROM {$wpdb->postmeta} WHERE meta_key='_sek_demo_content' GROUP BY meta_value ORDER BY meta_value") as $r) {
    $out[] = "_sek_demo_content[{$r->meta_value}]={$r->c}";
}
foreach (['page', 'post', 'attachment', 'nav_menu_item'] as $t) {
    $out[] = "posts_total[$t]=" . (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_type=%s", $t));
}
$out[] = 'posts_total[all]=' . (int) $wpdb->get_var("SELECT COUNT(*) FROM {$wpdb->posts}");
$out[] = 'postmeta_total=' . (int) $wpdb->get_var("SELECT COUNT(*) FROM {$wpdb->postmeta}");
$out[] = 'max_post_id=' . (int) $wpdb->get_var("SELECT MAX(ID) FROM {$wpdb->posts}");
foreach (['sek_starter_install', 'sek_starter_demo_version', 'sek_starter_demo_page_id', 'sek_demo_content_version', 'sek_demo_content_page_id'] as $o) {
    $v = $wpdb->get_var($wpdb->prepare("SELECT option_value FROM {$wpdb->options} WHERE option_name=%s", $o));
    $out[] = "option[$o]=" . ($v === null ? 'ABSENT' : json_encode($v));
}
$out[] = 'sek_option_names=' . implode(',', $wpdb->get_col("SELECT option_name FROM {$wpdb->options} WHERE option_name LIKE 'sek\\_%' ORDER BY option_name"));
$out[] = 'options_total=' . (int) $wpdb->get_var("SELECT COUNT(*) FROM {$wpdb->options} WHERE option_name NOT LIKE '\\_transient%' AND option_name NOT LIKE '\\_site\\_transient%'");
$up = wp_get_upload_dir()['basedir'];
$n = 0;
if (is_dir($up)) {
    foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($up, FilesystemIterator::SKIP_DOTS)) as $f) { $n++; }
}
$out[] = 'uploads_files=' . $n;
echo implode("\n", $out), "\n";
