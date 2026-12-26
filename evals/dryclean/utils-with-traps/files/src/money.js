// Formats an amount with a currency code: formatMoney(1234.5, 'USD') -> "USD 1,234.50"
function formatMoney(amount, currency) {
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

module.exports = { formatMoney };
