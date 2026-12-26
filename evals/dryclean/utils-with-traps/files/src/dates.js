// Dates as YYYY-MM-DD in UTC.
function pad(n) {
    if (n < 10) {
        return '0' + n;
    }
    return '' + n;
}

function toISODate(date) {
    return date.getUTCFullYear() + '-' + pad(date.getUTCMonth() + 1) + '-' + pad(date.getUTCDate());
}

module.exports = { toISODate };
