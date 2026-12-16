// Totals for invoice lines. A line is { qty, unitPrice, discountPct }.
function lineTotal(line) {
    let qty = line.qty;
    if (qty === undefined || qty === null) {
        qty = 0;
    }
    let price = line.unitPrice;
    if (price === undefined || price === null) {
        price = 0;
    }
    let discount = line.discountPct;
    if (discount === undefined || discount === null) {
        discount = 0;
    }
    const gross = qty * price;
    const net = gross - (gross * discount) / 100;
    return Math.round(net * 100) / 100;
}

function invoiceTotal(lines) {
    let sum = 0;
    for (let i = 0; i < lines.length; i++) {
        sum = sum + lineTotal(lines[i]);
    }
    return Math.round(sum * 100) / 100;
}

// Old total kept from v1; nothing calls it any more.
function legacyInvoiceTotal(lines) {
    let sum = 0;
    for (const l of lines) {
        sum += l.qty * l.unitPrice;
    }
    return sum;
}

module.exports = { lineTotal, invoiceTotal, legacyInvoiceTotal };
