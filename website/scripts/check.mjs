import { readFile, readdir, stat } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const origin = 'https://tinyprune.com';
const docsOrigin = 'https://docs.tinyprune.com';
const fail = message => { throw new Error(message); };
const load = path => readFile(new URL(path, root), 'utf8');
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(([, name, double, single]) => [name.toLowerCase(), double ?? single]));
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map(([tag]) => attrs(tag));
const ids = html => new Set([...html.matchAll(/\bid\s*=\s*["']([^"']+)["']/g)].map(([, id]) => id));
const htmlFiles = async (directory = '') => {
  const files = [];
  for (const entry of await readdir(new URL(directory, root), { withFileTypes: true })) {
    const path = directory + entry.name;
    if (entry.isDirectory() && !['node_modules', '.git'].includes(entry.name)) files.push(...await htmlFiles(`${path}/`));
    else if (entry.isFile() && path.endsWith('.html')) files.push(path);
  }
  return files;
};
const pages = new Map(await Promise.all((await htmlFiles()).map(async path => [path, await load(path)])));
const pathForURL = url => {
  const path = decodeURIComponent(url.pathname).replace(/^\//, '');
  if (!path || path.endsWith('/')) return `${path}index.html`;
  // Cloudflare Pages serves extensionless routes from matching HTML files.
  return pages.has(`${path}.html`) ? `${path}.html` : path;
};
const pageURL = path => new URL(path === 'index.html' ? '/' : path.replace(/index\.html$/, '').replace(/\.html$/, ''), origin);
const indexable = new Set();

for (const [path, html] of pages) {
  // Sparkle release-note documents are feed payloads, not product landing pages.
  if (path.startsWith('updates/')) continue;
  const meta = tags(html, 'meta');
  const links = tags(html, 'link');
  const noindex = meta.some(tag => /^(robots|googlebot)$/i.test(tag.name ?? '') && /\bnoindex\b/i.test(tag.content ?? ''));
  if (!/<!doctype html>/i.test(html)) fail(`${path}: missing HTML doctype`);
  if (!/<html\b[^>]*\blang=["']en["']/i.test(html)) fail(`${path}: missing English language declaration`);
  if ((html.match(/<main\b/gi) ?? []).length !== 1 || (html.match(/<h1\b/gi) ?? []).length !== 1) fail(`${path}: needs exactly one main and h1`);
  if (!meta.some(tag => tag.name === 'viewport' && tag.content?.includes('width=device-width'))) fail(`${path}: missing responsive viewport`);
  if (!/<title>[^<]+<\/title>/i.test(html) || !meta.some(tag => tag.name === 'description' && tag.content?.trim())) fail(`${path}: missing title or description`);
  if (path === '404.html' && !noindex) fail('404.html must be noindex');
  if (!noindex) {
    const expected = pageURL(path).href;
    const canonicals = links.filter(tag => tag.rel === 'canonical');
    if (canonicals.length !== 1 || canonicals[0].href !== expected) fail(`${path}: needs one self-referencing canonical ${expected}`);
    if (!meta.some(tag => tag.property === 'og:url' && tag.content === expected)) fail(`${path}: Open Graph URL must match canonical`);
    indexable.add(expected);
  }
}

// Check links and fragments in actual published HTML, including absolute same-site URLs.
for (const [path, html] of pages) {
  const references = [...html.matchAll(/\b(?:href|src|srcset)\s*=\s*["']([^"']+)["']/g)].flatMap(([, value]) => value.split(',').map(part => part.trim().split(/\s+/)[0]));
  for (const reference of references) {
    if (!reference || reference === '#') fail(`${path}: empty or placeholder reference`);
    if (/^(?:data:|mailto:|tel:)/i.test(reference)) continue;
    const url = new URL(reference, pageURL(path));
    if (!['https:', 'http:'].includes(url.protocol)) fail(`${path}: unsupported reference ${reference}`);
    if (url.origin === docsOrigin) fail(`${path}: documentation moved to ${origin}/docs/, link ${reference} there`);
    if (url.origin !== origin) continue;
    let target = pathForURL(url);
    let info;
    try { info = await stat(new URL(target, root)); } catch { fail(`${path}: missing local target ${reference}`); }
    if (info.isDirectory()) {
      target += '/index.html';
      try { await stat(new URL(target, root)); } catch { fail(`${path}: directory has no index ${reference}`); }
    }
    if (url.hash) {
      const targetHTML = pages.get(target) ?? (target.endsWith('.svg') ? await load(target) : undefined);
      if (!targetHTML || !ids(targetHTML).has(decodeURIComponent(url.hash.slice(1)))) fail(`${path}: missing local fragment ${reference}`);
    }
  }
}

const html = pages.get('index.html');
const links = tags(html, 'link');
const meta = tags(html, 'meta');
if (!links.some(tag => tag.rel === 'alternate' && tag.type === 'text/plain' && tag.href === `${origin}/llms.txt`)) fail('Landing head must discover llms.txt');
if (!tags(html, 'a').some(tag => tag.href === `${origin}/llms.txt` || tag.href === '/llms.txt')) fail('Landing navigation must expose the agent reference');
const privacy = pages.get('privacy.html');
if (!privacy) fail('Publish privacy.html for the Cloudflare Pages /privacy route');
for (const [path, source] of [['index.html', html], ['privacy.html', privacy]]) {
  const footer = source.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/i)?.[1] ?? '';
  if (!tags(footer, 'a').some(tag => tag.href === `${origin}/privacy`)) fail(`${path}: footer must link the canonical privacy page`);
}
for (const id of ['app-data', 'updates', 'website', 'support', 'changes']) {
  if (!ids(privacy).has(id)) fail(`Privacy policy must cover ${id}`);
}
for (const host of [`${origin}/docs/`, `${origin}/guides/`, 'https://github.com/navig-me/tinyprune/releases']) {
  if (!tags(html, 'a').some(tag => tag.href === `${host}/` || tag.href === host)) fail(`Landing page must link ${host}`);
}
for (const id of ['receipt', 'faq']) {
  if (!new RegExp(`id=["']${id}["'][^>]*>\\s*<[^>]+>`, 'i').test(html)) fail(`${id} needs static HTML content, not JavaScript-only rendering`);
}
if (!meta.some(tag => tag.name === 'twitter:card' && tag.content === 'summary_large_image')) fail('Landing page needs its social card');
if (/fonts\.googleapis|fonts\.gstatic|cdn\.tailwindcss/.test(html)) fail('Website must self-host fonts and styles');
const blocks = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
const nodes = blocks.flatMap(([, json]) => { const data = JSON.parse(json); return data['@graph'] ?? [data]; });
const software = nodes.find(node => node['@type'] === 'SoftwareApplication');
const website = nodes.find(node => node['@type'] === 'WebSite');
if (software?.['@id'] !== `${origin}/#software` || software?.url !== `${origin}/` || website?.url !== `${origin}/`) fail('Schema must describe the canonical website and software');
if (software.operatingSystem !== 'macOS 14 or later' || software.offers?.price !== '0' || !software.offers?.priceCurrency) fail('Software schema must reflect the free macOS release');
if (software.softwareHelp !== `${origin}/docs/`) fail('Schema must link the published help site');
const download = new URL(software.downloadUrl);
if (download.origin !== 'https://github.com' || download.username || download.password || download.search || download.hash ||
    !/^\/navig-me\/tinyprune\/releases(?:\/tag\/v\d+\.\d+\.\d+)?\/?$/.test(download.pathname)) {
  fail('Schema downloads must stay on this repository’s macOS release channel');
}

const robots = await load('robots.txt');
if (!/^Sitemap:\s*https:\/\/tinyprune\.com\/sitemap\.xml\s*$/m.test(robots)) fail('robots.txt must discover the canonical sitemap');
if (!/^User-agent:\s*\*\s*$/m.test(robots) || !/^Allow:\s*\/\s*$/m.test(robots) || /^Disallow:\s*\/\s*$/m.test(robots)) fail('Preserve the public allow-all crawler policy');
const sitemap = await load('sitemap.xml');
if (!sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')) fail('Sitemap needs the sitemap namespace');
const locations = [...sitemap.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(([, value]) => value.trim());
if (new Set(locations).size !== locations.length) fail('Sitemap contains duplicate URLs');
if (locations.length !== indexable.size || locations.some(url => !indexable.has(url))) fail('Sitemap must list exactly the canonical indexable product pages, excluding 404 and feed notes');

const llms = await load('llms.txt');
if (!llms.startsWith('# TinyPrune')) fail('Agent reference must identify TinyPrune');
const discoveryLinks = [...llms.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(([, url]) => new URL(url));
for (const required of [`${origin}/`, `${origin}/docs/`, `${origin}/guides/`]) if (!discoveryLinks.some(url => url.href === required)) fail(`Agent reference must link ${required}`);
for (const url of discoveryLinks) {
  if (url.origin === docsOrigin) fail(`Agent reference must link ${origin}/docs/, not ${url.href}`);
  if (url.origin !== origin) continue;
  const targetHTML = pages.get(pathForURL(url));
  if (!targetHTML) fail(`Agent reference links unknown page ${url.href}`);
  if (url.hash && !ids(targetHTML).has(decodeURIComponent(url.hash.slice(1)))) fail(`Agent reference links missing fragment ${url.href}`);
}
const headers = await load('_headers');
if (!headers.includes(`<${origin}/llms.txt>; rel="alternate"; type="text/plain"`)) fail('Response headers must discover the agent reference');
if (!pages.has('404.html') || indexable.has(pageURL('404.html').href)) fail('Publish a real noindex 404 outside the sitemap');
const socialImage = await readFile(new URL('og.png', root));
if (socialImage.toString('hex', 0, 8) !== '89504e470d0a1a0a' || socialImage.readUInt32BE(16) !== 1200 || socialImage.readUInt32BE(20) !== 630) fail('Social image must be a 1200x630 PNG');
for (const tag of meta.filter(tag => ['og:image', 'twitter:image'].includes(tag.property ?? tag.name))) {
  if (tag.content !== `${origin}/og.png`) fail('Social image metadata must reference the published image');
}

// Documentation lives at /docs/. These invariants carried over from the former docs.tinyprune.com checker.
const docs = pages.get('docs/index.html') ?? fail('Publish the documentation at docs/index.html');
const decode = text => text.replace(/&(amp|lt|gt|quot|apos|#39|#x27|nbsp);/g, (_, entity) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'", '#x27': "'", nbsp: ' ' })[entity]);
const text = markup => decode(markup.replace(/<(?:script|style)\b[^>]*>[\s\S]*?<\/(?:script|style)>/gi, '').replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
const docIds = [...docs.matchAll(/\bid=["']([^"']+)["']/g)].map(([, id]) => id);
if (docIds.length !== new Set(docIds).size) fail('docs/index.html: duplicate HTML id');
for (const id of ['start', 'install', 'safety', 'rules', 'preview', 'templates', 'agents', 'finder', 'cli', 'updates', 'cross-platform', 'faq',
  'download-or-use-homebrew', 'open-tinyprune', 'first-run', 'build-from-source', 'items-go-to-trash', 'keep-wins', 'very-broad-folders', 'pause-and-settings',
  'activity-and-restoring-items', 'exporting-and-importing-rule-configuration', 'old-node-modules', 'exit-codes', 'manage-rules-as-code', 'template-table']) {
  if (!docIds.includes(id)) fail(`docs/index.html: missing deep link anchor #${id} (published URLs from docs.tinyprune.com must keep working)`);
}
const docsArticle = docs.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1] ?? '';
for (const [heading] of docsArticle.matchAll(/<h[23]\b[^>]*>/g)) if (!attrs(heading).id) fail('docs/index.html: article headings require static IDs');
for (const [path] of pages) {
  if (!path.startsWith('docs/') && !path.startsWith('guides/') && path !== 'hazel-alternative.html') continue;
  const page = pages.get(path);
  const description = tags(page, 'meta').find(tag => tag.name === 'description')?.content ?? '';
  if (description.length < 120 || description.length > 160) fail(`${path}: meta description must be 120-160 characters (${description.length})`);
  const ld = [...page.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].flatMap(([, json]) => { const data = JSON.parse(json); return data['@graph'] ?? [data]; });
  const article = ld.find(node => ['TechArticle', 'CollectionPage'].includes(node['@type']));
  if (!article || article.url !== pageURL(path).href) fail(`${path}: structured data must describe the canonical page URL`);
  if (path.startsWith('guides/') && path !== 'guides/index.html' || path === 'hazel-alternative.html') {
    if (!/class="guide-answer"/.test(page)) fail(`${path}: lead with a short answer block`);
    if (!/<h2 id="questions">/.test(page)) fail(`${path}: needs a visible common-questions section`);
    if (!/class="guide-cta"/.test(page)) fail(`${path}: needs the download call to action`);
    if (!tags(page, 'a').some(tag => tag.href === `${origin}/guides/`)) fail(`${path}: link back to the guides hub`);
  }
  if (path === 'docs/index.html') {
    const faq = ld.find(node => node['@type'] === 'FAQPage');
    const section = docs.match(/<section id="faq"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
    const visible = new Map([...section.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map(([, question, answer]) => [text(question), text(answer)]));
    if (!faq || visible.size !== faq.mainEntity.length) fail('docs/index.html: FAQ schema and visible question counts differ');
    for (const question of faq.mainEntity) if (visible.get(question.name) !== text(question.acceptedAnswer.text)) fail(`docs/index.html: FAQ schema differs from visible answer: ${question.name}`);
  }
}
const hub = pages.get('guides/index.html') ?? fail('Publish the guides hub at guides/index.html');
for (const [path] of pages) {
  if ((path.startsWith('guides/') && path !== 'guides/index.html') || path === 'hazel-alternative.html') {
    if (!tags(hub, 'a').some(tag => tag.href === pageURL(path).href)) fail(`guides/index.html must link ${path}`);
    if (!llms.includes(pageURL(path).href)) fail(`llms.txt must list ${pageURL(path).href}`);
  }
}
const docsIcons = new Set(tags(await load('docs/assets/icons.svg'), 'symbol').map(tag => tag.id));
for (const [, symbol] of (await load('docs/app.js')).matchAll(/icon\('([a-z][a-z0-9-]*)'\)/g)) if (!docsIcons.has(symbol)) fail(`docs/app.js: unknown icon ${symbol}`);
for (const source of [docs, await load('docs/styles.css'), await load('docs/app.js')]) {
  if (/(?:fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com)/i.test(source)) fail('Documentation must not use external font or CDN hosts');
}
for (const [, target] of (await load('docs/styles.css')).matchAll(/url\(\s*['"]?([^'")\s]+)['"]?\s*\)/g)) {
  try { await stat(new URL(target.replace(/^\//, ''), root)); } catch { fail(`docs/styles.css: missing asset ${target}`); }
}
