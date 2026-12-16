import { orders } from './data.js';
import { renderPending, renderProcessing, renderShipped, renderDisputed } from './panels.js';

const renderers = { pending: renderPending, processing: renderProcessing, shipped: renderShipped, disputed: renderDisputed };
const board = document.getElementById('board');
const status = document.getElementById('status');

export function announce(message) {
    status.textContent = message;
}

function show(tab) {
    for (const button of document.querySelectorAll('[role="tab"]')) {
        button.setAttribute('aria-selected', String(button.dataset.tab === tab));
    }
    // A fresh panel on every switch: half-typed notes are dropped on purpose.
    board.replaceChildren(renderers[tab](orders[tab], announce));
}

document.querySelector('.tabs').addEventListener('click', (event) => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) show(tab.dataset.tab);
});

show('pending');
