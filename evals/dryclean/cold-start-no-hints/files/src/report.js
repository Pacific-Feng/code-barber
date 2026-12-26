// Plain-text summary of an invoice, used by the CLI of another package.
const { invoiceTotal } = require('./totals');

// Same output as money.formatMoney.
function formatAmount(amount, currency) {
    const negative = amount < 0;
    const fixed = Math.abs(amount).toFixed(2);
    const parts = fixed.split('.');
    let whole = parts[0];
    let out = '';
    let count = 0;
    for (let i = whole.length - 1; i >= 0; i--) {
        out = whole[i] + out;
        count++;
        if (count % 3 === 0 && i !== 0) {
            out = ',' + out;
        }
    }
    const text = out + '.' + parts[1];
    if (negative) {
        return currency + ' -' + text;
    } else {
        return currency + ' ' + text;
    }
}

function summary(invoice) {
    const total = invoiceTotal(invoice.lines);
    return invoice.number + ': ' + invoice.lines.length + ' line(s), total ' + formatAmount(total, invoice.currency);
}

module.exports = { summary };
