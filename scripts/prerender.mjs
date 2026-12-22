import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');
const indexPath = path.join(distDir, 'index.html');
const serverEntryPath = path.join(ssrDir, 'entry-server.js');

async function main() {
  if (!fs.existsSync(indexPath)) {
    throw new Error(`Missing client build output: ${indexPath}`);
  }
  if (!fs.existsSync(serverEntryPath)) {
    throw new Error(`Missing SSR build output: ${serverEntryPath}`);
  }

  const template = fs.readFileSync(indexPath, 'utf-8');
  if (!template.includes('<!--app-html-->')) {
    throw new Error('dist/index.html is missing the <!--app-html--> prerender marker.');
  }

  const { render } = await import(pathToFileURL(serverEntryPath).href);
  let appHtml = render();

  // React 19 renderToString may prepend hoisted <link rel="preload"> tags inside the root fragment;
  // strip duplicates when index.html <head> already declares the exact same preload.
  appHtml = appHtml.replace(/<link\b[^>]*rel="preload"[^>]*\/?>/gi, (tag) => {
    const hrefMatch = tag.match(/href="([^"]+)"/i);
    if (hrefMatch && template.includes(hrefMatch[1])) {
      return '';
    }
    return tag;
  });

  // Fail the build loudly if SSR returned empty output or wrong heading structure
  const h1Count = (appHtml.match(/<h1\b/gi) ?? []).length;
  const plainTextLength = appHtml
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim().length;

  if (h1Count !== 1) {
    throw new Error(`Prerender check failed: expected exactly 1 <h1>, found ${h1Count}.`);
  }
  if (plainTextLength < 1000) {
    throw new Error(
      `Prerender check failed: rendered plain text too short (${plainTextLength} chars).`,
    );
  }

  const requiredPhrases = [
    'Khan Constructions',
    'Ismail Khan',
    '30+ Years',
    '300+',
    '+91 9730785397',
    'Teli Galli, Latur, Maharashtra, India',
    'Commercial Construction',
    'Waterproofing',
    'Flooring and Tiling',
    'Reinforcement and Shuttering',
  ];
  for (const phrase of requiredPhrases) {
    if (!appHtml.includes(phrase)) {
      throw new Error(`Prerender check failed: missing required business text "${phrase}".`);
    }
  }

  const finalHtml = template.replace('<!--app-html-->', appHtml);
  fs.writeFileSync(indexPath, finalHtml, 'utf-8');
  fs.rmSync(ssrDir, { recursive: true, force: true });

  console.log(
    `[prerender] Injected ${appHtml.length.toLocaleString()} bytes of semantic HTML ` +
      `(${plainTextLength.toLocaleString()} text chars, ${h1Count} <h1>) into dist/index.html`,
  );
}

main().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
