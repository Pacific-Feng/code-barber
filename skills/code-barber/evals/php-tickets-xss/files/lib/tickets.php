<?php
function load_tickets($file)
{
    $rows = json_decode(file_get_contents($file), true);
    $bags = [];
    foreach ($rows as $row) {
        $bags[] = new TicketBag($row);
    }
    return $bags;
}
