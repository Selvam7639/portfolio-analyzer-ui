// Quick script to generate an expired JWT token for testing
// Run with: node generate-expired-token.js

const crypto = require('crypto');

// Same config as backend
const SECRET = 'MySecretKeyForPortfolioAnalyzerApplicationChangeThisInProduction2024';
const ALGORITHM = 'HS256';

// Helper function to base64url encode
function base64urlEncode(str) {
  return Buffer.from(str, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

// Helper function to sign
function sign(data) {
  const key = Buffer.from(SECRET, 'utf8');
  return crypto
    .createHmac('sha256', key)
    .update(data)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

// Create header
const header = {
  alg: ALGORITHM,
  typ: 'JWT'
};

// Create payload with expiration in the past (1 hour ago)
const now = Math.floor(Date.now() / 1000);
const payload = {
  sub: 'testuser@example.com',
  iat: now - 3600,  // issued 1 hour ago
  exp: now - 1800   // expired 30 minutes ago
};

// Encode header and payload
const headerEncoded = base64urlEncode(JSON.stringify(header));
const payloadEncoded = base64urlEncode(JSON.stringify(payload));

// Create signature
const signature = sign(`${headerEncoded}.${payloadEncoded}`);

// Combine all parts
const expiredToken = `${headerEncoded}.${payloadEncoded}.${signature}`;

console.log('\n✅ EXPIRED JWT TOKEN FOR TESTING:\n');
console.log(expiredToken);
console.log('\n📋 How to use:');
console.log('1. Open browser DevTools (F12)');
console.log('2. Go to Console tab');
console.log('3. Run: localStorage.setItem("token", "<paste-token-here>")');
console.log('4. Refresh the page and trigger any API call');
console.log('5. You should be redirected to login page\n');
