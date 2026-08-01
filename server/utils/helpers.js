/**
 * utils/helpers.js — Shared Utility Functions
 */

/**
 * formatCurrency — formats a number as USD currency string
 * @param {number} amount
 * @returns {string}  e.g. "$1,299.99"
 */
const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

/**
 * paginate — extracts page/limit from query and builds a skip value
 * @param {Object} query
 * @returns {{ page, limit, skip }}
 */
const paginate = (query) => {
  const page  = Math.max(1, parseInt(query.page)  || 1);
  const limit = Math.min(50, parseInt(query.limit) || 12);
  const skip  = (page - 1) * limit;
  return { page, limit, skip };
};

/**
 * generateSKU — generates a random SKU string
 * @param {string} prefix
 * @returns {string}  e.g. "PRD-A3F9B2"
 */
const generateSKU = (prefix = 'PRD') => {
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${rand}`;
};

/**
 * slugify — converts a string to URL-safe slug
 * @param {string} text
 * @returns {string}
 */
const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');

/**
 * pick — picks specific keys from an object
 * @param {Object} obj
 * @param {string[]} keys
 * @returns {Object}
 */
const pick = (obj, keys) =>
  keys.reduce((acc, key) => {
    if (obj[key] !== undefined) acc[key] = obj[key];
    return acc;
  }, {});

/**
 * calculateOrderSummary — computes itemsPrice, shippingPrice, taxPrice, totalPrice
 * @param {Array}  items  — [{ price, quantity }]
 * @returns {Object}
 */
const calculateOrderSummary = (items) => {
  const itemsPrice    = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingPrice = itemsPrice >= 50 ? 0 : 9.99;
  const taxPrice      = Math.round(itemsPrice * 0.08 * 100) / 100;
  const totalPrice    = Math.round((itemsPrice + shippingPrice + taxPrice) * 100) / 100;
  return { itemsPrice, shippingPrice, taxPrice, totalPrice };
};

module.exports = {
  formatCurrency,
  paginate,
  generateSKU,
  slugify,
  pick,
  calculateOrderSummary,
};
