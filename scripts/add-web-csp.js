// Adds a Content-Security-Policy header to the exported web build (dist/vercel.json), so a page can
// only run our own scripts and only talk to our API and Firebase sign-in. This limits what an injected
// script could do with the sign-in tokens the web version keeps in localStorage (LT4 risk R11).
//
// Usage: node scripts/add-web-csp.js <dist folder>
// Reads EXPO_PUBLIC_API_URL and EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN from the environment.
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const dist = process.argv[2] || 'dist';
const api = new URL(process.env.EXPO_PUBLIC_API_URL).origin;
const authDomain = process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN;
if (!authDomain) throw new Error('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN is not set');

// Expo writes a small inline script into every page; allow exactly those scripts by their hash
// instead of allowing every inline script.
const hashes = new Set();
for (const file of fs.readdirSync(dist, { recursive: true })) {
  if (!String(file).endsWith('.html')) continue;
  const html = fs.readFileSync(path.join(dist, String(file)), 'utf8');
  for (const [, body] of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
    if (body.trim()) hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
}

const policy = [
  "default-src 'self'",
  // Google sign-in (signInWithPopup) loads Google's helper scripts.
  `script-src 'self' ${[...hashes].join(' ')} https://apis.google.com https://www.gstatic.com`,
  // react-native-web writes its styles at run time.
  "style-src 'self' 'unsafe-inline'",
  // Recipe photos come from the recipe provider over HTTPS.
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${api} https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com`,
  `frame-src https://${authDomain} https://accounts.google.com`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const file = path.join(dist, 'vercel.json');
const config = JSON.parse(fs.readFileSync(file, 'utf8'));
config.headers[0].headers.push({ key: 'Content-Security-Policy', value: policy });
fs.writeFileSync(file, JSON.stringify(config, null, 2) + '\n');
console.log(`CSP added with ${hashes.size} inline script hash(es)`);
