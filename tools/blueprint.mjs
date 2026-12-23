#!/usr/bin/env node
/**
 * The project's blueprint: one self-contained HTML page, dated and stamped with
 * its commit, that shows the functional modules and which of them change
 * together, how far each is due for refactoring and for its documentation,
 * where change concentrates in it, the findings, risks and debt on the list, the
 * critical points, and the reviews, chapters and decisions (METHOD, "Where
 * knowledge lives").
 *
 * It is generated and never edited: every fact in it comes from the
 * configuration, the state documents and git. So it is written outside the
 * repository, and each one keeps the date and commit it shows.
 *
 *   node blueprint.mjs [--config <file>] [--out <dir>]   prints the page's path
 *   node blueprint.mjs --self-test                       checks the parsers and the layout
 *
 * The page is blueprint.html with the data put in; it loads nothing from the
 * network. The default folder is `blueprints` in the system's temporary
 * directory. Needs Node 22.5 or later.
 */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { git, isStarted, lines, measure, readConfig } from './modules.mjs';

const DOCUMENTS = {
  openWork: 'docs/open-work.md',
  map: 'docs/functional-map.md',
  reviews: 'docs/reviews',
  criticalPaths: 'docs/critical-paths.md',
  decisions: 'docs/adr',
  refactoringDecisions: 'docs/rdr',
  technical: 'docs/technical',
};
const HOTSPOTS = 10; // files shown for each module
const WIDEST_COMMIT = 6; // a commit across more modules says little about which belong together

const readText = (path) => (existsSync(path) ? readFileSync(path, 'utf8').replace(/\r\n/g, '\n') : '');

/** The date each file in these folders last changed, from one pass over the history. */
const lastChanges = (folders) => {
  const dates = new Map();
  const present = folders.filter((folder) => existsSync(folder));
  if (present.length === 0) return dates;
  for (const entry of git('log', '--format=%x00%as', '--name-only', '--', ...present).split('\0').filter(Boolean)) {
    const [date, ...files] = entry.trim().split('\n');
    for (const file of files.filter(Boolean)) if (!dates.has(file)) dates.set(file, date);
  }
  return dates;
};
const firstHeading = (text) => /^#\s+(.+)$/m.exec(text)?.[1].trim() ?? null;

/** The first sentence of a finding, short enough for a list. */
const firstSentence = (text) => {
  const sentence = /^([\s\S]*?[.!?])(?=\s+[A-Z`*(\[]|\s*$)/.exec(text)?.[1] ?? text;
  return sentence.length <= 280 ? sentence : `${sentence.slice(0, 280).replace(/\s+\S*$/, '')} …`;
};

/**
 * The list's known defects and refactoring debt (METHOD rule 3), one entry per
 * line that starts with a finding's ID: `- **M05-04** · P2 · 05, 09 — text`.
 * A line written by hand may miss the bold or use another bullet or dash; one
 * that still has no ID goes into `unread`, so that no defect is dropped unsaid.
 */
export const parseOpenWork = (text, ids, unread = []) => {
  const entries = [];
  let kind = null;
  let label = null;
  let inDefects = false;
  let current = null;
  const finish = () => {
    if (current) entries.push(toEntry(current, ids));
    current = null;
  };
  for (const line of text.split('\n')) {
    const h2 = /^## (.+)/.exec(line);
    if (h2) {
      finish();
      inDefects = /known defects/i.test(h2[1]);
      kind = /refactoring debt/i.test(h2[1]) ? 'debt' : null;
      label = kind ? h2[1].trim() : null;
      continue;
    }
    const h3 = /^### (.+)/.exec(line);
    if (h3) {
      finish();
      if (inDefects) {
        label = h3[1].trim();
        kind = /untriaged/i.test(label) ? 'untriaged' : /accepted/i.test(label) ? 'accepted' : 'other';
      }
      continue;
    }
    if (!kind) continue;
    if (/^[-*+] (?:\*\*[A-Za-z0-9]+-\d+\*\*|[A-Za-z0-9]+-\d+(?=\s*[·,]))/.test(line)) {
      finish();
      current = { kind, label, text: line.slice(2) };
    } else if (current && /^\s+\S/.test(line)) {
      current.text += ` ${line.trim()}`;
    } else {
      finish();
      if (kind !== 'debt' && /^[-*+] /.test(line)) unread.push(line);
    }
  }
  finish();
  return entries;
};

const toEntry = ({ kind, label, text }, ids) => {
  const head = /^((?:(?:\*\*)?[A-Za-z0-9]+-\d+(?:\*\*)?[,\s]*(?:and\s+)?)+)·\s*(?:(P\d)\s*·\s*)?(.*?)\s+[—–-]\s+([\s\S]*)$/.exec(text);
  const found = head
    ? head[1].match(/[A-Za-z0-9]+-\d+/g)
    : [/^(?:\*\*)?([A-Za-z0-9]+-\d+)/.exec(text)[1]];
  const where = head?.[3] ?? '';
  const body = head?.[4] ?? text;
  let modules = where.split(',').map((part) => part.trim()).filter((id) => ids.has(id));
  if (modules.length === 0) {
    const prefix = /^M(\w+?)-\d+$/.exec(found[0] ?? '')?.[1];
    if (prefix && ids.has(prefix)) modules = [prefix];
  }
  return {
    ids: found,
    kind,
    label,
    priority: head?.[2] ?? null,
    modules,
    everywhere: /^all\b/i.test(where),
    where,
    summary: firstSentence(body),
    text: body,
    reopen: /(Reopen[^.]*\.)/.exec(body)?.[1] ?? null,
    accepted: /Accepted on (\d{4}-\d{2}-\d{2})/.exec(body)?.[1] ?? null,
  };
};

/**
 * The register of critical paths (METHOD rule 7): a `### CP-NN · title` heading
 * per point, and `Files:` and `Net:` paragraphs of backticked paths.
 */
export const parseCriticalPaths = (text, tracked, ownerOf) => {
  const points = [];
  for (const block of text.split(/^### /m).slice(1)) {
    const [heading, ...rest] = block.split('\n');
    const title = /^([A-Za-z]+-\d+)\s*·\s*(.+)$/.exec(heading.trim());
    if (!title) continue;
    const body = rest.join('\n');
    const paths = (label) => {
      const paragraph = new RegExp(`(?:^|\\n)${label}:([\\s\\S]*?)(?:\\n[ \\t]*\\n|$)`).exec(body);
      return paragraph ? [...paragraph[1].matchAll(/`([^`]+)`/g)].map((match) => match[1]) : [];
    };
    const files = paths('Files');
    const modules = {};
    for (const path of files) {
      const under = path.endsWith('/') ? tracked.filter((file) => file.startsWith(path)) : [path];
      for (const file of under) {
        const id = ownerOf(file)?.id;
        if (id) (modules[id] ??= new Set()).add(path);
      }
    }
    points.push({
      id: title[1],
      title: title[2].trim(),
      reviewers: /Reviewers:\s*(.+)/.exec(body)?.[1].trim() ?? '',
      files,
      net: paths('Net'),
      modules: Object.fromEntries(Object.entries(modules).map(([id, set]) => [id, [...set]])),
    });
  }
  return points;
};

/** A module's latest review: by the date in its name, or else its last change. */
export const latestReview = (reviews, id) => {
  const key = (doc) => {
    const named = /-(\d{4}-\d{2}-\d{2})(?:-(\d+))?\.md$/.exec(doc.path);
    return `${named?.[1] ?? doc.date ?? ''} ${(named?.[2] ?? '').padStart(3, '0')}`;
  };
  return reviews.filter((doc) => doc.prefix === id).sort((a, b) => key(b).localeCompare(key(a)))[0] ?? null;
};

/** The Markdown documents of a folder, each with its title and last change. */
const documentsIn = (folder, dates) =>
  existsSync(folder)
    ? readdirSync(folder)
        .filter((name) => name.endsWith('.md'))
        .sort()
        .map((name) => {
          const path = `${folder}/${name}`;
          const text = readText(path);
          return {
            path,
            prefix: /^([A-Za-z0-9]+)-/.exec(name)?.[1] ?? null,
            title: firstHeading(text) ?? name,
            status: /\*\*Status:\*\*\s*([^\n.;—(]+)/.exec(text)?.[1].trim() ?? null,
            date: dates.get(path) ?? null,
          };
        })
    : [];

/**
 * How often each pair of modules changed in the same commit, and how strongly
 * that ties them: the count against how often each changed at all, so a module
 * every commit touches does not pull the whole plan into one knot.
 */
const changedTogether = (start, counted, ownerOf) => {
  const pairs = new Map();
  const touched = new Map();
  const log = git('log', '--no-merges', '--name-only', '--format=%x00%H', `${start}..HEAD`);
  for (const entry of log.split('\0').filter(Boolean)) {
    const [, ...files] = entry.trim().split('\n');
    const ids = new Set(files.filter((file) => file && counted(file)).map((file) => ownerOf(file)?.id).filter(Boolean));
    for (const id of ids) touched.set(id, (touched.get(id) ?? 0) + 1);
    if (ids.size < 2 || ids.size > WIDEST_COMMIT) continue;
    const sorted = [...ids].sort();
    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        const key = `${sorted[i]} ${sorted[j]}`;
        pairs.set(key, (pairs.get(key) ?? 0) + 1);
      }
    }
  }
  return [...pairs]
    .map(([key, count]) => {
      const [a, b] = key.split(' ');
      return { a, b, count, strength: count / Math.sqrt(touched.get(a) * touched.get(b)) };
    })
    .sort((x, y) => y.count - x.count);
};

/**
 * Where each module is drawn: modules that change together pull each other
 * close, all push each other apart. No randomness, so the same history draws
 * the same plan.
 */
export const layout = (nodes, edges, width = 1000, height = 620) => {
  const n = nodes.length;
  const at = nodes.map((_, i) => ({ x: Math.cos((2 * Math.PI * i) / n) * 300, y: Math.sin((2 * Math.PI * i) / n) * 220 }));
  const index = new Map(nodes.map((node, i) => [node.id, i]));
  const strongest = Math.max(1e-9, ...edges.map((edge) => edge.strength));
  const steps = 800;
  for (let step = 0; step < steps; step++) {
    const push = at.map(() => ({ x: 0, y: 0 }));
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = at[i].x - at[j].x;
        const dy = (at[i].y - at[j].y) * 1.6; // a label is wider than it is tall
        const d = Math.max(1, Math.hypot(dx, dy));
        const room = nodes[i].r + nodes[j].r + 150;
        const force = 40000 / (d * d) + (d < room ? (room - d) * 0.8 : 0);
        push[i].x += (dx / d) * force;
        push[i].y += (dy / d) * force;
        push[j].x -= (dx / d) * force;
        push[j].y -= (dy / d) * force;
      }
    }
    for (const edge of edges) {
      const a = index.get(edge.a);
      const b = index.get(edge.b);
      const pull = 0.02 * (edge.strength / strongest) ** 1.5;
      push[a].x += (at[b].x - at[a].x) * pull;
      push[a].y += (at[b].y - at[a].y) * pull;
      push[b].x += (at[a].x - at[b].x) * pull;
      push[b].y += (at[a].y - at[b].y) * pull;
    }
    const limit = 1 + 24 * (1 - step / steps);
    for (let i = 0; i < n; i++) {
      push[i].x -= at[i].x * 0.006;
      push[i].y -= at[i].y * 0.006 * 1.6;
      const length = Math.hypot(push[i].x, push[i].y);
      const scale = length > limit ? limit / length : 1;
      at[i].x += push[i].x * scale;
      at[i].y += push[i].y * scale;
    }
  }
  // Stretched to fill the drawing, each axis on its own: the plan is a diagram,
  // not a map, and the labels need the room.
  const marginX = 120;
  const marginY = 50;
  const xs = at.map((p) => p.x);
  const ys = at.map((p) => p.y);
  const scaleX = (width - 2 * marginX) / Math.max(1, Math.max(...xs) - Math.min(...xs));
  const scaleY = (height - 2 * marginY) / Math.max(1, Math.max(...ys) - Math.min(...ys));
  const midX = (Math.max(...xs) + Math.min(...xs)) / 2;
  const midY = (Math.max(...ys) + Math.min(...ys)) / 2;
  return at.map((p) => ({ x: Math.round(width / 2 + (p.x - midX) * scaleX), y: Math.round(height / 2 + (p.y - midY) * scaleY) }));
};

/** A link to a file at this commit, on the host the repository is pushed to. */
const remoteAt = (commit) => {
  let url;
  try {
    url = git('remote', 'get-url', 'origin').trim();
  } catch {
    return null;
  }
  url = url
    .replace(/^git@([^:]+):/, 'https://$1/')
    .replace(/^ssh:\/\/git@/, 'https://')
    .replace(/\/\/[^@/]+@/, '//')
    .replace(/\.git$/, '');
  let host;
  try {
    host = new URL(url).host;
  } catch {
    return null;
  }
  if (host.endsWith('github.com')) return { name: 'GitHub', template: `${url}/blob/${commit}/{path}` };
  if (host.endsWith('bitbucket.org')) return { name: 'Bitbucket', template: `${url}/src/${commit}/{path}` };
  if (host.includes('gitlab')) return { name: 'GitLab', template: `${url}/-/blob/${commit}/{path}` };
  return null;
};

const build = (configPath) => {
  const raw = JSON.parse(readText(configPath));
  const config = readConfig(JSON.stringify(raw), configPath);
  if (config.modules.length === 0) throw new Error('No modules yet, so there is nothing to draw: /adopt cuts them once there is code.');
  const documents = { ...DOCUMENTS, ...(raw.documents ?? {}) };
  const ids = new Set(config.modules.map((module) => module.id));
  const chapterOf = new Map(config.modules.map((module) => [module.id, module.chapter ?? module.id]));

  const refactor = measure(config, false);
  const docs = measure(config, true);
  const docsOf = new Map(docs.modules.map((module) => [module.id, module]));
  const tracked = lines(git('ls-files'));
  const commit = git('rev-parse', 'HEAD').trim();

  const dates = lastChanges([documents.reviews, documents.technical, documents.decisions, documents.refactoringDecisions]);
  const reviews = documentsIn(documents.reviews, dates).filter((doc) => doc.path !== documents.map);
  const chapters = documentsIn(documents.technical, dates);
  const edges = changedTogether(refactor.start, refactor.counted, refactor.ownerOf);
  const largest = Math.max(1, ...refactor.modules.map((module) => module.lines));

  const modules = refactor.modules.map((module) => {
    const documented = docsOf.get(module.id);
    const chapter = chapterOf.get(module.id);
    const review = latestReview(reviews, module.id);
    return {
      id: module.id,
      name: module.name,
      paths: module.paths,
      files: module.files.size,
      lines: module.lines,
      r: Math.round(11 + 24 * Math.sqrt(module.lines / largest)),
      refactor: {
        due: module.due,
        commits: module.commits.size,
        changed: module.changed,
        since: module.baseDate,
        sinceCommit: module.base.slice(0, 7),
      },
      docs:
        chapter === module.id
          ? { due: documented.due, commits: documented.commits.size, changed: documented.changed, since: documented.baseDate }
          : { sharedWith: chapter },
      hotspots: [...module.files]
        .filter(([, file]) => file.commits > 0)
        .sort(([a, x], [b, y]) => y.commits - x.commits || y.changed - x.changed || a.localeCompare(b))
        .slice(0, HOTSPOTS)
        .map(([path, file]) => ({ path, commits: file.commits, changed: file.changed, lines: file.lines })),
      review: review && { path: review.path, title: review.title, date: review.date },
      chapter: (() => {
        const doc = chapters.find((candidate) => candidate.prefix === chapter);
        return doc ? { path: doc.path, title: doc.title, date: doc.date } : null;
      })(),
    };
  });
  const places = layout(modules, edges);
  modules.forEach((module, i) => Object.assign(module, places[i]));

  const unread = [];
  const findings = parseOpenWork(readText(documents.openWork), ids, unread);
  const project = basename(git('rev-parse', '--show-toplevel').trim());
  return {
    project,
    drawn: new Date().toLocaleDateString('sv-SE'),
    commit,
    branch: git('rev-parse', '--abbrev-ref', 'HEAD').trim(),
    uncommitted: lines(git('status', '--porcelain')).length,
    root: process.cwd().replace(/\\/g, '/'),
    remote: remoteAt(commit),
    thresholds: config.thresholds,
    start: { commit: refactor.start.slice(0, 7), date: git('show', '-s', '--format=%as', refactor.start).trim() },
    widestCommit: WIDEST_COMMIT,
    unclaimed: refactor.unclaimed.length,
    map: existsSync(documents.map) ? documents.map : null,
    modules,
    edges,
    findings,
    unread,
    openWork: existsSync(documents.openWork) ? documents.openWork : null,
    points: parseCriticalPaths(readText(documents.criticalPaths), tracked, refactor.ownerOf),
    criticalPaths: existsSync(documents.criticalPaths) ? documents.criticalPaths : null,
    reviews: reviews.filter((doc) => !ids.has(doc.prefix)),
    decisions: documentsIn(documents.decisions, dates).filter((doc) => /^\d+$/.test(doc.prefix ?? '')),
    refactoringDecisions: documentsIn(documents.refactoringDecisions, dates).filter((doc) => /^\d+$/.test(doc.prefix ?? '')),
  };
};

const argv = process.argv.slice(2);
const option = (name) => {
  const at = argv.indexOf(name);
  if (at < 0) return undefined;
  if (!argv[at + 1]) throw new Error(`${name} needs a value.`);
  return argv[at + 1];
};

/** The parsers and the layout, checked on small samples. */
const selfTest = () => {
  const ids = new Set(['01', '05', '09']);
  const list = [
    '# Open work',
    '## Known defects',
    '### Untriaged',
    '- **M05-04** · P1 · 05, 09 — A booking can be taken twice. The lock is',
    '  taken after the read.',
    '- **M01-02** · 01 — Repaired in code.',
    '### Accepted risks',
    '- **M09-01**, **M09-02** · P3 · 09 — A slow page. Accepted on 2026-12-01.',
    '  Reopen when a customer reports it.',
    '## Refactoring debt',
    '- **AA-01** · all of `apps/api` — Transactions outside the core.',
    '## Features and repairs',
    '- **M05-09** · P2 · 05 — not a defect line, so not read.',
  ].join('\n');
  const [twice, repaired, slow, debt, ...rest] = parseOpenWork(list, ids);
  assert.deepEqual(rest, [], 'the features and repairs are not read');
  assert.deepEqual([twice.kind, twice.priority, twice.modules], ['untriaged', 'P1', ['05', '09']]);
  assert.equal(twice.summary, 'A booking can be taken twice.');
  assert.equal(twice.text, 'A booking can be taken twice. The lock is taken after the read.');
  assert.deepEqual([repaired.priority, repaired.modules], [null, ['01']]);
  assert.deepEqual([slow.kind, slow.ids, slow.accepted], ['accepted', ['M09-01', 'M09-02'], '2026-12-01']);
  assert.equal(slow.reopen, 'Reopen when a customer reports it.');
  assert.deepEqual([debt.kind, debt.everywhere, debt.modules], ['debt', true, []]);

  const unread = [];
  const byHand = parseOpenWork(
    [
      '## Known defects',
      '### Untriaged',
      '- M05-05 · P1 · 05 — Not bold.',
      '* **M05-06** · P1 · 05 - A star and a hyphen.',
      '- **M05-07** · P2 · 05 – An en dash - and a hyphen.',
      '- A defect with no ID.',
      '  Its second line.',
    ].join('\n'),
    ids,
    unread,
  );
  assert.deepEqual(byHand.map((entry) => [entry.ids[0], entry.priority]), [['M05-05', 'P1'], ['M05-06', 'P1'], ['M05-07', 'P2']]);
  assert.equal(byHand[2].text, 'An en dash - and a hyphen.');
  assert.deepEqual(unread, ['- A defect with no ID.'], 'a line that cannot be read is told');

  const report = (path, date = null) => ({ path, date, prefix: '05' });
  const second = report('docs/reviews/05-billing-2026-12-22-2.md');
  assert.equal(
    latestReview([report('05-billing.md', '2026-10-01'), second, report('05-billing-2026-12-22.md', '2026-12-23')], '05'),
    second,
  );
  assert.equal(latestReview([second], '09'), null);

  const register = [
    '# Critical paths',
    '### CP-01 · The session context',
    'Module 01 · Reviewers: security',
    '',
    'Files: `src/auth/session.ts`,',
    '`src/db/`',
    '',
    'Prose that names `src/elsewhere.ts`.',
    '',
    'Net: `src/auth/session.test.ts`',
  ].join('\n');
  const owners = { 'src/auth/session.ts': '01', 'src/db/pool.ts': '09', 'src/db/rls.ts': '09' };
  const [point] = parseCriticalPaths(register, Object.keys(owners), (file) => (owners[file] ? { id: owners[file] } : undefined));
  assert.deepEqual(point.files, ['src/auth/session.ts', 'src/db/']);
  assert.deepEqual(point.net, ['src/auth/session.test.ts']);
  assert.deepEqual(point.modules, { '01': ['src/auth/session.ts'], '09': ['src/db/'] });
  assert.equal(point.reviewers, 'security');

  const nodes = [{ id: 'a', r: 20 }, { id: 'b', r: 20 }, { id: 'c', r: 20 }];
  const edges = [{ a: 'a', b: 'b', count: 9, strength: 0.9 }];
  const first = layout(nodes, edges);
  assert.deepEqual(layout(nodes, edges), first, 'the same history draws the same plan');
  for (const p of first) assert.ok(p.x >= 0 && p.x <= 1000 && p.y >= 0 && p.y <= 620, 'inside the drawing');
  const d = (i, j) => Math.hypot(first[i].x - first[j].x, first[i].y - first[j].y);
  assert.ok(d(0, 1) < d(0, 2) && d(0, 1) < d(1, 2), 'modules that change together are drawn closer');
  console.log('blueprint.mjs self-test passed.');
};

const isMain = isStarted(import.meta.url);
if (isMain && argv.includes('--self-test')) {
  try {
    selfTest();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
} else if (isMain) {
  try {
    const given = option('--config');
    const out = resolve(option('--out') ?? join(tmpdir(), 'blueprints'));
    const configPath = given ? resolve(given) : join(process.env.CLAUDE_PROJECT_DIR ?? process.cwd(), '.claude', 'method.json');
    process.chdir(git('rev-parse', '--show-toplevel').trim());
    if (!existsSync(configPath)) {
      throw new Error(`No configuration at ${configPath}. Write one (docs/configuration.md), or pass --config <file>.`);
    }
    const data = build(configPath);
    const template = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'blueprint.html'), 'utf8');
    const page = template
      .replace('__TITLE__', () => `${data.project} blueprint, ${data.drawn}`)
      .replace('__BLUEPRINT_DATA__', () => JSON.stringify(data).replace(/</g, '\\u003c'));
    mkdirSync(out, { recursive: true });
    const file = join(out, `blueprint-${data.project}-${data.drawn}-${data.commit.slice(0, 7)}.html`);
    writeFileSync(file, page);
    console.log(file);
    for (const line of data.unread) console.error(`No finding ID, so not on the blueprint: ${line}`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
