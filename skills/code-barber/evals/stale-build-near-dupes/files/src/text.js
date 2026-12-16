// Text helpers for previews.
function clamp(n, min, max) {
    if (n < min) {
        return min;
    }
    if (n > max) {
        return max;
    }
    return n;
}

function truncate(text, max) {
    const limit = clamp(max, 0, text.length);
    if (limit === text.length) {
        return text;
    }
    return text.slice(0, Math.max(0, limit - 1)) + '…';
}

function wordCount(text) {
    const parts = text.split(' ');
    let count = 0;
    for (let i = 0; i < parts.length; i++) {
        if (parts[i] !== '') {
            count = count + 1;
        }
    }
    return count;
}

module.exports = { truncate, wordCount };
