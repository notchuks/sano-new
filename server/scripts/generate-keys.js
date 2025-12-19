const crypto = require('crypto');
const fs = require('fs');

// Generate key pair
const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: {
    type: 'spki',
    format: 'pem'
  },
  privateKeyEncoding: {
    type: 'pkcs8',
    format: 'pem'
  }
});

// Write keys to files
fs.writeFileSync('private.key', privateKey);
fs.writeFileSync('public.key', publicKey);

// Print keys in format suitable for .env file
console.log('\nAdd these to your .env file:\n');
console.log(`JWT_PRIVATE_KEY="${privateKey.replace(/\n/g, '\\n')}"`);
console.log(`\nJWT_PUBLIC_KEY="${publicKey.replace(/\n/g, '\\n')}"`);