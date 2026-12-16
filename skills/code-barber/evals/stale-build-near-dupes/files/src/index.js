// Public entry point of textkit.
const { slugify } = require('./slug');
const { urlKey } = require('./url');
const { truncate, wordCount } = require('./text');
const { percent } = require('./numbers');

module.exports = { slugify, urlKey, truncate, wordCount, percent };
