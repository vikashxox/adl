const crypto = require('crypto');

const generateImageHash = (buffer) => {
  return crypto.createHash('sha256').update(buffer).digest('hex');
};

const sanitize = (str) => {
  if (typeof str !== 'string') return '';
  return str.replace(/[<>]/g, '').trim();
};

module.exports = { generateImageHash, sanitize };
