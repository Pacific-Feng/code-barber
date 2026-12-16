// Number helpers.
function clamp(n, min, max) {
    if (n < min) {
        return min;
    }
    if (n > max) {
        return max;
    }
    return n;
}

function percent(part, total) {
    if (total === 0) {
        return 0;
    }
    return Math.round(clamp(part / total, 0, 1) * 100);
}

module.exports = { percent };
