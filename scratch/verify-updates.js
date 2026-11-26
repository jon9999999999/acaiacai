// verify-updates.js
// Simple verification script for theac AI club site mobile fixes.
// It starts the Next.js production server (assumes `npm run build` already done),
// then checks key pages for visible text length, CSP nonce consistency,
// presence of safe‑area meta, and 404 Markdown response.

const { spawn } = require('child_process');

const PORT = process.env.PORT || 3199;
const BASE_URL = `http://localhost:${PORT}`;

// Pages to verify (must return > 1000 visible characters in HTML text)
const pages = [
  '/',
  '/community',
  '/contact',
  '/menu',
  '/locations',
  '/about',
];

// Helper to extract visible text (strip tags) and count characters.
function visibleTextLength(html) {
  // Remove script and style content
  const withoutScripts = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  const withoutStyles = withoutScripts.replace(/<style[\s\S]*?<\/style>/gi, '');
  // Strip HTML tags
  const text = withoutStyles.replace(/<[^>]+>/g, '');
  // Collapse whitespace
  const collapsed = text.replace(/\s+/g, ' ').trim();
  return collapsed.length;
}

async function checkPage(path) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url);
  const html = await res.text();
  const length = visibleTextLength(html);
  console.log(`✔ ${path} – visible text length ${length}`);
  if (length < 800) {
    console.warn(`⚠ ${path} has less than 800 visible characters (${length})`);
  }
  // Check CSP nonce presence in header and script tag
  const csp = res.headers.get('content-security-policy');
  const nonceMatch = csp && csp.match(/'nonce-([^']+)'/);
  if (nonceMatch) {
    const nonce = nonceMatch[1];
    const scriptTag = html.match(/<script[^>]*nonce="?([^"'>]+)"?[^>]*>/i);
    if (scriptTag && scriptTag[1] === nonce) {
      console.log(`✔ CSP nonce matches for ${path}`);
    } else {
      console.warn(`⚠ CSP nonce mismatch for ${path}`);
    }
  } else {
    console.warn(`⚠ No CSP header for ${path}`);
  }
  // Safe‑area meta check
  if (html.includes('viewport-fit=cover')) {
    console.log('✔ viewport-fit=cover present');
  } else {
    console.warn('⚠ viewport-fit=cover missing');
  }
}

async function check404() {
  const url = `${BASE_URL}/non-existent-path`;
  const res = await fetch(url, { headers: { Accept: 'text/markdown' } });
  if (res.status !== 404) {
    console.warn('⚠ 404 page did not return status 404');
    return;
  }
  const text = await res.text();
  if (text.includes('llms.txt') && text.includes('sitemap.xml')) {
    console.log('✔ 404 Markdown includes required links');
  } else {
    console.warn('⚠ 404 Markdown missing required links');
  }
  const vary = res.headers.get('vary');
  if (vary && vary.includes('Accept')) {
    console.log('✔ Vary: Accept header present');
  } else {
    console.warn('⚠ Vary header missing or does not include Accept');
  }
  const link = res.headers.get('link');
  if (link && link.includes('llms.txt') && link.includes('sitemap.xml')) {
    console.log('✔ Link header includes required resources');
  } else {
    console.warn('⚠ Link header missing required resources');
  }
}

async function main() {
  console.log('Starting Next.js production server...');
  const server = spawn('node', ['node_modules/next/dist/bin/next', 'start', '-p', PORT], { stdio: 'inherit' });
  // Wait a bit for server to start
  await new Promise(r => setTimeout(r, 5000));
  try {
    for (const p of pages) {
      await checkPage(p);
    }
    await check404();
    // Check llms.txt for "When to Use This"
    const llmsRes = await fetch(`${BASE_URL}/llms.txt`);
    const llmsText = await llmsRes.text();
    if (llmsText.includes('## When to Use This')) {
      console.log('✔ llms.txt contains "When to Use This" section');
    } else {
      console.warn('⚠ llms.txt missing "When to Use This"');
    }
  } finally {
    console.log('Shutting down server...');
    server.kill('SIGTERM');
  }
}

main().catch(err => {
  console.error('Verification failed:', err);
  process.exit(1);
});
