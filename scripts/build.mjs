#!/usr/bin/env node
// Builds the GitHub profile: reads the portfolio data feed and GitHub activity,
// writes the animated SVGs in assets/ and README.md from templates/README.md.
// No dependencies; Node 20+. Run: node scripts/build.mjs
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { ACCENTS } from './lib/svg.mjs';
import { hero } from './lib/hero.mjs';
import { button, sectionHeader, projectCard, stats, stack, footer } from './lib/components.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = (...p) => path.join(ROOT, ...p);
const config = JSON.parse(await readFile(out('profile.config.json'), 'utf8'));
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

async function getJSON(url, init = {}) {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(25000) });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

// ---------- data ----------
const data = await getJSON(config.dataUrl, { headers: { accept: 'application/json' } });
if (!data?.profile?.name || !Array.isArray(data.projects) || !data.projects.length) {
  throw new Error('Portfolio data feed is missing profile or projects; leaving the profile untouched.');
}
const { profile } = data;
const projects = data.projects;
const site = config.portfolio.replace(/\/$/, '');
const abs = (u) => (!u ? '' : /^https?:/.test(u) ? u : `${site}${u.startsWith('/') ? '' : '/'}${u}`);

async function github() {
  const result = { contributions: null, repos: null };
  const headers = { 'user-agent': 'profile-readme-builder', accept: 'application/vnd.github+json' };
  if (TOKEN) headers.authorization = `bearer ${TOKEN}`;
  try {
    const u = await getJSON(`https://api.github.com/users/${config.username}`, { headers });
    result.repos = u.public_repos;
  } catch (e) { console.warn('GitHub user lookup failed:', e.message); }
  if (TOKEN) {
    try {
      const q = `query{user(login:"${config.username}"){contributionsCollection{contributionCalendar{totalContributions}}}}`;
      const r = await getJSON('https://api.github.com/graphql', { method: 'POST', headers, body: JSON.stringify({ query: q }) });
      result.contributions = r?.data?.user?.contributionsCollection?.contributionCalendar?.totalContributions ?? null;
    } catch (e) { console.warn('Contribution lookup failed:', e.message); }
  }
  return result;
}
const gh = await github();

// ---------- logos for the stack ----------
const SKILL_ICONS = {
  'LangChain': { glyph: 'chain' },
  'RAG Systems': { glyph: 'rag' },
  'LLM Integration': { glyph: 'spark' },
  'Core ML Fundamentals': { glyph: 'net' },
  'React.js & Next.js': ['react', 'nextjs'],
  'HTML5 & CSS3': ['html5', 'css3'],
  'Tailwind CSS': ['tailwindcss'],
  'Node.js & Express.js': ['nodejs', 'express'],
  'Python': ['python'],
  'JavaScript': ['javascript'],
  'TypeScript': ['typescript'],
  'Java': ['java'],
  'C / C++': ['c', 'cplusplus'],
  'MongoDB & Supabase': ['mongodb', 'supabase'],
  'PostgreSQL': ['postgresql'],
  'Prisma ORM': ['prisma'],
  'Git': ['git'],
};
const INVERT = new Set(['nextjs', 'express', 'prisma', 'github']);

function iconsFor(name) {
  const m = SKILL_ICONS[name];
  if (Array.isArray(m)) return { icons: m };
  if (m?.glyph) return { icons: [], glyph: m.glyph };
  const guess = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  return { icons: [guess], fallbackGlyph: true };
}

const categories = (data.skills || []).map((c) => ({
  title: c.title,
  items: (c.skills || []).map((s) => ({ name: s.name, ...iconsFor(s.name) })),
}));

const logos = {};
await Promise.all(
  [...new Set(categories.flatMap((c) => c.items.flatMap((i) => i.icons)))].map(async (key) => {
    for (const variant of ['original', 'plain']) {
      try {
        const res = await fetch(`https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${key}/${key}-${variant}.svg`, { signal: AbortSignal.timeout(15000) });
        if (!res.ok) continue;
        const svg = await res.text();
        logos[key] = { data: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`, invert: INVERT.has(key) };
        return;
      } catch { /* try next variant */ }
    }
  })
);
// A guessed icon that does not exist becomes a drawn glyph instead.
for (const c of categories) for (const i of c.items) {
  if (i.fallbackGlyph && !logos[i.icons[0]]) { i.icons = []; i.glyph = 'spark'; }
}

// ---------- pick the featured projects ----------
const byId = new Map(projects.map((p) => [p.id, p]));
const pinned = (config.pinned || []).map((id) => byId.get(id)).filter(Boolean);
const fill = projects
  .filter((p) => !pinned.includes(p) && p.evidence?.featured && p.demoUrl)
  .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
const featured = [...pinned, ...fill].slice(0, 4);
const others = projects.filter((p) => !featured.includes(p));

// ---------- write SVGs ----------
await rm(out('assets'), { recursive: true, force: true });
await mkdir(out('assets/projects'), { recursive: true });
const write = (rel, content) => writeFile(out(rel), content);

const eduRole = (data.timeline || []).find((t) => t.type === 'education')?.role;
const education = config.education || [eduRole, profile.university].filter(Boolean).join(' · ');

await write('assets/hero.svg', hero({
  name: profile.name,
  role: profile.role,
  education,
  status: profile.status || 'Open to opportunities',
  phrases: config.typing,
  handle: config.username,
}));

const [cyan, violet, pink, amber] = ACCENTS;
const buttons = [
  ['btn-resume', 'Résumé', 'resume', cyan, 'lg'],
  ['btn-portfolio', 'Portfolio', 'globe', violet, 'lg'],
  ['btn-linkedin', 'LinkedIn', 'linkedin', cyan, 'lg'],
  ['btn-email', 'Email me', 'mail', pink, 'lg'],
  ['btn-leetcode', 'LeetCode', 'code', amber, 'sm'],
  ['btn-x', 'X / Twitter', 'x', violet, 'sm'],
  ['btn-instagram', 'Instagram', 'instagram', pink, 'sm'],
];
for (const [file, label, icon, accent, size] of buttons) await write(`assets/${file}.svg`, button({ label, icon, accent, size }));

const headers = [['h-numbers', 1, 'By the numbers', cyan], ['h-work', 2, 'Featured work', violet], ['h-stack', 3, 'Tech stack', pink], ['h-universe', 4, 'Contribution universe', amber], ['h-more', 5, 'Dig deeper', cyan]];
for (const [file, n, title, accent] of headers) await write(`assets/${file}.svg`, sectionHeader(n, title, accent));

const gpa = String(profile.gpa || '').match(/[\d.]+/)?.[0];
const statItems = [
  gpa && { value: gpa, label: 'CGPA' },
  { value: projects.length, label: 'Projects built' },
  { value: projects.filter((p) => p.demoUrl).length, label: 'Live demos' },
  gh.contributions != null
    ? { value: gh.contributions, label: 'Contributions · 12 mo' }
    : gh.repos != null && { value: gh.repos, label: 'Public repos' },
  { value: (data.certifications || []).length, label: 'Certifications' },
].filter(Boolean);
await write('assets/stats.svg', stats(statItems));

for (const [i, p] of featured.entries()) await write(`assets/projects/${p.id}.svg`, projectCard(p, i));
await write('assets/stack.svg', stack(categories, logos));

const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
await write('assets/footer.svg', footer({
  line: "Thanks for stopping by — let's build something people use.",
  sub: `auto-synced from ${site.replace(/^https?:\/\//, '')} · ${today}`,
}));

// ---------- README ----------
const mdEsc = (s = '') => String(s).replace(/\|/g, '\\|').replace(/\n+/g, ' ');
const htmlEsc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function featuredCell(p) {
  const href = p.demoUrl || p.githubUrl || site;
  const links = [
    p.demoUrl && `<a href="${p.demoUrl}"><b>Live demo ↗</b></a>`,
    p.githubUrl && `<a href="${p.githubUrl}">Source</a>`,
  ].filter(Boolean).join(' &nbsp;·&nbsp; ');
  const ev = p.evidence || {};
  const how = [
    ev.architecture && `<b>Architecture:</b> ${htmlEsc(ev.architecture)}`,
    ev.decisions && `<b>Key decision:</b> ${htmlEsc(ev.decisions)}`,
    p.challenges && `<b>Hard part:</b> ${htmlEsc(p.challenges)}`,
    p.tech?.length && `<b>Stack:</b> ${htmlEsc(p.tech.join(', '))}`,
  ].filter(Boolean).map((l) => `<li>${l}</li>`).join('');
  return `<td width="50%" valign="top">
<a href="${href}"><img src="assets/projects/${p.id}.svg" width="100%" alt="${htmlEsc(p.name)} — ${htmlEsc(p.tagline)}"/></a>
<p align="center">${links}</p>
<details><summary><b>How it's built</b></summary><ul>${how}</ul></details>
</td>`;
}
const rowsOf = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));
const featuredHtml = `<table>\n${rowsOf(featured, 2).map((r) => `<tr>\n${r.map(featuredCell).join('\n')}\n</tr>`).join('\n')}\n</table>`;

const moreProjects = `<details>
<summary><b>🚀 More projects (${others.length})</b> — every one has a demo or source you can open</summary>
<br/>

| Project | What it does | Built with | Links |
|---|---|---|---|
${others.map((p) => `| **${mdEsc(p.name)}** | ${mdEsc(p.tagline)} | ${mdEsc((p.tech || []).slice(0, 4).join(', '))} | ${[p.demoUrl && `[Demo](${p.demoUrl})`, p.githubUrl && `[Code](${p.githubUrl})`].filter(Boolean).join(' · ') || '—'} |`).join('\n')}

</details>`;

const certs = data.certifications || [];
const featuredCerts = certs.filter((c) => c.featured);
const certifications = `<details>
<summary><b>🏅 Certifications (${certs.length})</b></summary>
<br/>

${featuredCerts.map((c) => `- **[${mdEsc(c.name)}](${c.credentialUrl})** — ${mdEsc(c.issuer)}, ${c.year}`).join('\n')}

<details><summary>Show all ${certs.length}</summary>

${certs.filter((c) => !c.featured).map((c) => `- [${mdEsc(c.name)}](${c.credentialUrl}) — ${mdEsc(c.issuer)}`).join('\n')}

</details>
</details>`;

const journey = `<details>
<summary><b>🧭 Journey</b></summary>
<br/>

${(data.timeline || []).map((t) => `- **${mdEsc(t.role)}** · ${mdEsc(t.company)} · _${mdEsc(t.period)}_  \n  ${mdEsc(t.desc)}${(t.achievements || []).filter((a) => !/see below/i.test(a)).map((a) => `\n  - ${mdEsc(a)}`).join('')}`).join('\n')}

</details>`;

const tpl = await readFile(out('templates/README.md'), 'utf8');
const vars = {
  PORTFOLIO_URL: site,
  RESUME_URL: abs(profile.resumeUrl) || site,
  LINKEDIN_URL: profile.linkedin,
  EMAIL: profile.email,
  TWITTER_URL: profile.twitter,
  LEETCODE_URL: config.extraLinks?.leetcode,
  INSTAGRAM_URL: config.extraLinks?.instagram,
  USERNAME: config.username,
  CONTRIB_FILE: config.contributionTheme || 'profile-night-rainbow.svg',
  HERO_ALT: htmlEsc(`${profile.name} — ${profile.role}. ${education}. ${profile.status || ''}`),
  TAGLINE: htmlEsc(profile.tagline || ''),
  STATS_ALT: htmlEsc(statItems.map((s) => `${s.value} ${s.label}`).join(' · ')),
  STACK_ALT: htmlEsc(categories.map((c) => `${c.title}: ${c.items.map((i) => i.name).join(', ')}`).join('. ')),
  FOOTER_ALT: htmlEsc(`Auto-synced from ${site} on ${today}`),
  FEATURED: featuredHtml,
  MORE_PROJECTS: moreProjects,
  CERTIFICATIONS: certifications,
  JOURNEY: journey,
};
const readme = tpl.replace(/\{\{(\w+)\}\}/g, (m, k) => (vars[k] ?? m));
const missing = [...readme.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]);
if (missing.length) throw new Error(`Template placeholders without values: ${missing.join(', ')}`);
await write('README.md', readme);

console.log(`Built profile: ${featured.length} featured, ${others.length} more projects, ${certs.length} certs, contributions=${gh.contributions}, logos=${Object.keys(logos).length}`);
