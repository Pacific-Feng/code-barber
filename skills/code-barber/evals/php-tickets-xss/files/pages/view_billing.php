<?php
// Billing page.
$pageTitle = 'Billing';
$tickets = [];
foreach (load_tickets($dataFile) as $t) {
    if ($t->category === 'billing') {
        $tickets[] = $t;
    }
}

// Optional search on the title, case-insensitive.
$q = trim($_GET['q'] ?? '');
if ($q !== '') {
    $tickets = array_values(array_filter($tickets, function ($t) use ($q) {
        return stripos($t->title, $q) !== false;
    }));
}

// High priority first, then newest first.
$rank = ['high' => 0, 'medium' => 1, 'low' => 2];
usort($tickets, function ($a, $b) use ($rank) {
    $r = $rank[$a->priority] <=> $rank[$b->priority];
    return $r !== 0 ? $r : strcmp($b->created, $a->created);
});

$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
$current = null;
foreach ($tickets as $t) {
    if ($t->id === $id) {
        $current = $t;
    }
}

include __DIR__ . '/../lib/header.php';
?>
<h1><?= htmlspecialchars($pageTitle, ENT_QUOTES, 'UTF-8') ?></h1>
<form method="get">
    <input type="hidden" name="action" value="billing">
    <input type="search" name="q" value="<?= htmlspecialchars($q, ENT_QUOTES, 'UTF-8') ?>">
    <button>Search</button>
</form>
<?php if ($q !== ''): ?>
<p class="hint">Results for "<?= htmlspecialchars($q, ENT_QUOTES, 'UTF-8') ?>"</p>
<?php endif; ?>
<?php if ($current): ?>
<section class="detail">
    <h2><?= htmlspecialchars($current->title, ENT_QUOTES, 'UTF-8') ?></h2>
    <?php if (!empty($current->code)): ?>
    <p class="code">Ref <?= htmlspecialchars($current->code, ENT_QUOTES, 'UTF-8') ?></p>
    <?php endif; ?>
    <p class="note"><?= $current->note ?></p>
    <p class="meta">Opened <?= $current->formatCreated() ?></p>
</section>
<?php endif; ?>
<table>
    <tr><th>Title</th><th>Status</th><th>Priority</th><th>Amount</th><th>Ref</th></tr>
    <?php foreach ($tickets as $t): ?>
    <tr>
        <td><a href="?action=billing&amp;id=<?= $t->id ?>"><?= htmlspecialchars($t->title, ENT_QUOTES, 'UTF-8') ?></a></td>
        <td><?= htmlspecialchars($t->formatStatus(), ENT_QUOTES, 'UTF-8') ?></td>
        <td class="prio-<?= htmlspecialchars($t->priority, ENT_QUOTES, 'UTF-8') ?>"><?= htmlspecialchars($t->priority, ENT_QUOTES, 'UTF-8') ?></td>
        <td class="num"><?= $t->formatAmount() ?></td>
        <td><?= !empty($t->code) ? htmlspecialchars($t->code, ENT_QUOTES, 'UTF-8') : '-' ?></td>
    </tr>
    <?php endforeach; ?>
</table>
<?php include __DIR__ . '/../lib/footer.php'; ?>
