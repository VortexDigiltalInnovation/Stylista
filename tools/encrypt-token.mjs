// Cifra il token del Worker con una passphrase (PBKDF2-SHA256 + AES-256-GCM) e stampa il blocco per js/config.js
// Uso:  node tools/encrypt-token.mjs "<token>" "<passphrase>"
// Verifica: node tools/encrypt-token.mjs --verify '<json del blocco>' "<passphrase>"
import { webcrypto as crypto } from 'node:crypto';
const ITER = 310000, b64 = u => Buffer.from(u).toString('base64');
async function key(pass, salt, iter) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
const [a, b, c] = process.argv.slice(2);
if (a === '--verify') {
  const blob = JSON.parse(b), k = await key(c, Buffer.from(blob.salt, 'base64'), blob.iter);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Buffer.from(blob.iv, 'base64') }, k, Buffer.from(blob.ct, 'base64'));
  console.log('OK, token:', new TextDecoder().decode(pt));
} else if (a && b) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(b, salt, ITER), new TextEncoder().encode(a));
  console.log(JSON.stringify({ v: 1, iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) }));
} else { console.log('Uso: node tools/encrypt-token.mjs "<token>" "<passphrase>"'); process.exit(1); }
