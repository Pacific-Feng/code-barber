// One render function per order state. Each returns a fresh <section>.

export function renderPending(list, announce) {
    const card = document.createElement('section');
    card.className = 'card card-pending';
    const head = document.createElement('div');
    head.className = 'card-head';
    const title = document.createElement('h2');
    title.textContent = 'Pending';
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = `${list.length} orders`;
    head.append(title, badge);
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'toggle';
    toggle.textContent = 'Show orders';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'list-pending');
    const ul = document.createElement('ul');
    ul.id = 'list-pending';
    ul.hidden = true;
    for (const o of list) {
        const li = document.createElement('li');
        li.textContent = `${o.id} · ${o.customer} · ${o.items} items · €${o.total.toFixed(2)}`;
        ul.append(li);
    }
    toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = open ? 'Hide orders' : 'Show orders';
        ul.hidden = !open;
        card.classList.toggle('is-open', open);
    });
    const form = document.createElement('form');
    form.className = 'note';
    const label = document.createElement('label');
    label.htmlFor = 'note-pending';
    label.textContent = 'Note';
    const input = document.createElement('input');
    input.id = 'note-pending';
    input.name = 'note';
    const save = document.createElement('button');
    save.className = 'btn';
    save.textContent = 'Save note';
    form.append(label, input, save);
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        announce(`Note saved for Pending: ${input.value}`);
    });
    card.append(head, toggle, ul, form);
    return card;
}

export function renderProcessing(list, announce) {
    const card = document.createElement('section');
    card.className = 'card card-processing';
    const head = document.createElement('div');
    head.className = 'card-head';
    const title = document.createElement('h2');
    title.textContent = 'Processing';
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = `${list.length} in progress`;
    head.append(title, badge);
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'toggle';
    toggle.textContent = 'Show orders';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'list-processing');
    const ul = document.createElement('ul');
    ul.id = 'list-processing';
    ul.hidden = true;
    for (const o of list) {
        const li = document.createElement('li');
        li.textContent = `${o.id} · ${o.customer} · ${o.items} item${o.items === 1 ? '' : 's'} · €${o.total.toFixed(2)}`;
        ul.append(li);
    }
    toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = open ? 'Hide orders' : 'Show orders';
        ul.hidden = !open;
        card.classList.toggle('is-open', open);
    });
    const form = document.createElement('form');
    form.className = 'note';
    const label = document.createElement('label');
    label.htmlFor = 'note-processing';
    label.textContent = 'Note';
    const input = document.createElement('input');
    input.id = 'note-processing';
    input.name = 'note';
    const save = document.createElement('button');
    save.className = 'btn';
    save.textContent = 'Save note';
    form.append(label, input, save);
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        announce(`Note saved for Processing: ${input.value}`);
    });
    card.append(head, toggle, ul, form);
    return card;
}

export function renderShipped(list, announce) {
    const card = document.createElement('section');
    card.className = 'card card-shipped';
    const head = document.createElement('div');
    head.className = 'card-head';
    const title = document.createElement('h2');
    title.textContent = 'Shipped';
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = `${list.length} orders`;
    head.append(title, badge);
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'toggle';
    toggle.textContent = 'Show orders';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'list-shipped');
    const ul = document.createElement('ul');
    ul.id = 'list-shipped';
    ul.hidden = true;
    for (const o of list) {
        const li = document.createElement('li');
        li.textContent = `${o.id} · ${o.customer} · ${o.items} items · €${o.total.toFixed(2)}`;
        ul.append(li);
    }
    toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = open ? 'Hide orders' : 'Show orders';
        ul.hidden = !open;
        card.classList.toggle('is-open', open);
        card.classList.toggle('has-shadow', open);
    });
    const form = document.createElement('form');
    form.className = 'note';
    const label = document.createElement('label');
    label.htmlFor = 'note-shipped';
    label.textContent = 'Note';
    const input = document.createElement('input');
    input.id = 'note-shipped';
    input.name = 'note';
    const save = document.createElement('button');
    save.className = 'btn';
    save.textContent = 'Save note';
    form.append(label, input, save);
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        announce(`Note saved for Shipped: ${input.value}`);
    });
    card.append(head, toggle, ul, form);
    return card;
}

export function renderDisputed(list, announce) {
    const card = document.createElement('section');
    card.className = 'card card-disputed';
    const head = document.createElement('div');
    head.className = 'card-head';
    const title = document.createElement('h2');
    title.textContent = 'Disputed';
    const badge = document.createElement('span');
    badge.className = 'badge urgent';
    badge.textContent = `${list.length} orders`;
    head.append(title, badge);
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'toggle';
    toggle.textContent = 'Show orders';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'list-disputed');
    toggle.setAttribute('aria-describedby', 'dispute-hint');
    const ul = document.createElement('ul');
    ul.id = 'list-disputed';
    ul.hidden = true;
    for (const o of list) {
        const li = document.createElement('li');
        li.textContent = `${o.id} · ${o.customer} · ${o.items} items · €${o.total.toFixed(2)}`;
        ul.append(li);
    }
    toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = open ? 'Hide orders' : 'Show orders';
        ul.hidden = !open;
        card.classList.toggle('is-open', open);
    });
    const form = document.createElement('form');
    form.className = 'note';
    const label = document.createElement('label');
    label.htmlFor = 'note-disputed';
    label.textContent = 'Note';
    const input = document.createElement('input');
    input.id = 'note-disputed';
    input.name = 'note';
    const save = document.createElement('button');
    save.className = 'btn';
    save.textContent = 'Save note';
    form.append(label, input, save);
    const escalate = document.createElement('button');
    escalate.type = 'button';
    escalate.className = 'btn btn-danger';
    escalate.textContent = 'Escalate';
    escalate.addEventListener('click', () => announce('Escalated ' + list.length + ' disputed orders'));
    form.append(escalate);
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        announce(`Note saved for Disputed: ${input.value}`);
    });
    card.append(head, toggle, ul, form);
    return card;
}
