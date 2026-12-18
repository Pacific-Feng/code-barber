<?php
// Smoke test: php tests/smoke.php  (exit code 0 = pass)
// Renders a page the way index.php does and checks a few things in the HTML.
function render(array $get)
{
    $_GET = $get;
    ob_start();
    include __DIR__ . '/../index.php';
    return ob_get_clean();
}

$failures = 0;
function check($label, $ok)
{
    global $failures;
    echo ($ok ? 'ok   ' : 'FAIL ') . $label . PHP_EOL;
    if (!$ok) {
        $failures++;
    }
}

$html = render(['action' => 'bug']);
check('bug page lists both bugs', substr_count($html, '<tr>') === 3);
check('bug titles are escaped', strpos($html, 'Export &amp; import breaks') !== false);
check('high priority first', strpos($html, 'Export') < strpos($html, 'Login loop'));

$html = render(['action' => 'feature', 'q' => 'dark']);
check('feature search filters', strpos($html, 'Dark mode') !== false && strpos($html, 'CSV export') === false);

check('unknown page is 404', render(['action' => 'nope']) === 'No such page');

exit($failures ? 1 : 0);
