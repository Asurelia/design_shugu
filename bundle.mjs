#!/usr/bin/env node
// ============================================================
// Shugu Forge — design extraction bundler
//
// Produces 100%-self-contained HTML files for Claude Design upload:
//   - inlines assets/celestial-veil.css  (replaces the <link>)
//   - inlines assets/icons.js            (replaces the <script src>)
//   - keeps each file's own <style> blocks (already inline)
//
// Usage:   node bundle.mjs
// Output:  _bundled/pages/*.html  +  _bundled/overlays/*.html
//          (each opens standalone, no external files except Google Fonts)
// ============================================================
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(root, 'assets', 'celestial-veil.css'), 'utf8');
const iconsJs = readFileSync(join(root, 'assets', 'icons.js'), 'utf8');

const inlineStyle = '<style data-inlined="celestial-veil">\n' + css + '\n</style>';
const inlineScript = '<script data-inlined="icons">\n' + iconsJs + '\n</script>';

// match the shared-asset references regardless of relative depth (../ or ../../)
const cssLinkRe = /<link[^>]*celestial-veil\.css[^>]*>/g;
const iconsScriptRe = /<script[^>]*assets\/icons\.js[^>]*><\/script>/g;

const outRoot = join(root, '_bundled');
if (existsSync(outRoot)) rmSync(outRoot, { recursive: true, force: true });

let count = 0;
for (const sub of ['pages', 'overlays']) {
  const srcDir = join(root, sub);
  if (!existsSync(srcDir)) continue;
  const outDir = join(outRoot, sub);
  mkdirSync(outDir, { recursive: true });
  for (const name of readdirSync(srcDir)) {
    if (!name.endsWith('.html')) continue;
    let html = readFileSync(join(srcDir, name), 'utf8');
    const hadCss = cssLinkRe.test(html); cssLinkRe.lastIndex = 0;
    const hadIcons = iconsScriptRe.test(html); iconsScriptRe.lastIndex = 0;
    html = html.replace(cssLinkRe, inlineStyle).replace(iconsScriptRe, inlineScript);
    writeFileSync(join(outDir, name), html, 'utf8');
    count++;
    const flags = (hadCss ? '' : ' [no css link!]') + (hadIcons ? '' : ' [no icons script!]');
    console.log('  ✓ ' + sub + '/' + name + flags);
  }
}
console.log('\nBundled ' + count + ' self-contained files → _bundled/');
console.log('Note: mascot.html references an external chibi PNG (has a CSS gradient fallback).');
