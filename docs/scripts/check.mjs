import { readFile, readdir } from 'node:fs/promises';

// docs.tinyprune.com only redirects to https://tinyprune.com/docs/; the guide itself is published from website/docs/.
const fail = message => { throw new Error(message); };
const root = new URL('../', import.meta.url);
const target = 'https://tinyprune.com/docs/';
const redirects = (await readFile(new URL('_redirects', root), 'utf8')).split('\n').filter(line => line.trim() && !line.startsWith('#'));
const rules = redirects.map(line => line.trim().split(/\s+/));
for (const [from, to, status] of rules) {
  if (!from?.startsWith('/') || !to?.startsWith('https://tinyprune.com/') || status !== '301') fail(`Redirect must be a permanent redirect to tinyprune.com: ${line(from, to, status)}`);
}
function line(...parts) { return parts.join(' '); }
const catchAll = rules.find(([from]) => from === '/*');
if (!catchAll || catchAll[1] !== target) fail(`/* must redirect to ${target}`);
if (rules.at(-1)[0] !== '/*') fail('Put the /* catch-all after the specific redirects');
for (const required of ['/robots.txt', '/llms.txt']) if (!rules.some(([from]) => from === required)) fail(`Redirect ${required} to the main site`);
const files = (await readdir(root)).filter(name => !['_redirects', 'index.html', 'package.json', 'scripts'].includes(name));
if (files.length) fail(`docs/ must contain only the redirect site; move ${files.join(', ')} to website/docs/`);
const fallback = await readFile(new URL('index.html', root), 'utf8');
if (!fallback.includes(`<link rel="canonical" href="${target}">`)) fail('Fallback page must canonicalize to the new documentation URL');
