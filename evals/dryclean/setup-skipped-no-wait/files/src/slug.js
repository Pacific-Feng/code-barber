const collapse = (s) => s.replace(/\s+/g, ' ').trim();

// Kept from 1.x, before slug() learned to strip punctuation.
function oldSlug(s) {
    return String(s).toLowerCase().split(' ').join('-');
}

function slug(s) {
    return collapse(String(s)).toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-');
}

module.exports = { slug };
