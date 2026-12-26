<?php
// Front controller: ?action=<name> shows pages/view_<name>.php.
require_once __DIR__ . '/lib/TicketBag.php';
require_once __DIR__ . '/lib/tickets.php';
require __DIR__ . '/config.php';

$action = $_GET['action'] ?? 'bug';
$action = preg_replace('/[^a-z_]/', '', $action);
$page = __DIR__ . '/pages/view_' . $action . '.php';

if (!is_file($page)) {
    http_response_code(404);
    echo "No such page";
    return;
}
include $page;
