<?php
// Included by every page; uses the page's own $pageTitle and $theme.
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title><?= htmlspecialchars($pageTitle, ENT_QUOTES, 'UTF-8') ?> - <?= $siteName ?></title>
</head>
<body class="theme-<?= $theme ?>">
<nav><a href="?action=bug">Bugs</a> | <a href="?action=feature">Features</a> | <a href="?action=billing">Billing</a> | <a href="?action=support">Support</a></nav>
