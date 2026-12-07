#!/usr/bin/env node
/**
 * The functional modules of a project, and how far each is due (METHOD rules 4
 * and 5).
 *
 * The modules come from the project's configuration, `.claude/method.json`
 * (docs/configuration.md), or from the file given with `--config`. Each tracked
 * file the configuration includes belongs to the first module whose paths match
 * it. A module's last pass is the latest commit with a `Refactored:` trailer
 * naming it (`Documented:` with --docs); before it has one, the configuration's
 * `since`, or the first commit. A module is due once the commits that changed it
 * since reach the threshold, or once the lines they changed reach the given
 * share of its size. A module with a `chapter` is documented in that module's
 * chapter, so with --docs its files count toward that module.
 *
 *   node modules.mjs [--docs]            every module, the most due first
 *   node modules.mjs [--docs] <id>       one module's files, the most changed
 *                                        first; with --docs, its commits since
 *   node modules.mjs --unclaimed         the files no module claims (exit 1 if any)
 *   node modules.mjs --owner <file>...   the module each file belongs to
 *   node modules.mjs --self-test         checks this script on a scratch repository
 *
 * Every form takes `--config <file>`. Needs Node 22.5 or later (path.matchesGlob).
 * blueprint.mjs imports the counting from here.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

if (typeof posix.matchesGlob !== 'function') {
  console.error('modules.mjs needs Node 22.5 or later, for path.matchesGlob.');
  process.exit(2);
}

const DEFAULT_THRESHOLDS = { commits: 30, share: 1, docsCommits: 20, docsShare: 0.5, warn: 150, stop: 200 };
const ROLES = ['architect', 'owner']; // METHOD rule 19
const REVIEW_MODELS = ['haiku', 'sonnet', 'opus', 'fable']; // the Agent tool's model names

export const git = (...args) =>
  execFileSync('git', ['-c', 'core.quotePath=false', ...args], { encoding: 'utf8', maxBuffer: 1 << 28 });
export const lines = (text) => text.split('\n').map((line) => line.trim()).filter(Boolean);
export const matches = (file, globs) => globs.some((glob) => posix.matchesGlob(file, glob));

/** The path a file has now, from numstat's `a/{old => new}/b` or `old => new`. */
const currentPath = (path) =>
  path.replace(/\{[^{}]* => ([^{}]*)\}/, '$1').replace(/^.* => /, '').replace('//', '/');

/** The path a renamed file had before, from the same forms. */
const previousPath = (path) =>
  path.replace(/\{([^{}]*) => [^{}]*\}/, '$1').replace(/ => .*$/, '').replace('//', '/');

/** Lines of a text file; a binary or missing file counts as none. */
const lineCount = (file) => {
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    return 0;
  }
  if (text.includes('\0')) return 0;
  return text === '' ? 0 : text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
};

/** The configuration, checked, so a mistake is named instead of miscounted. */
export const readConfig = (text, source) => {
  let config;
  try {
    config = JSON.parse(text);
  } catch (error) {
    throw new Error(`${source} is not valid JSON: ${error.message}`);
  }
  const fail = (message) => {
    throw new Error(`${source}: ${message}`);
  };
  const globs = (value, where) => {
    if (value === undefined) return undefined;
    if (!Array.isArray(value) || !value.every((glob) => typeof glob === 'string' && glob !== '')) {
      fail(`${where} must be a list of glob patterns`);
    }
    return value;
  };
  if (!Array.isArray(config?.modules) || config.modules.length === 0) fail('`modules` must list at least one module');
  const ids = new Set();
  for (const [index, module] of config.modules.entries()) {
    if (typeof module?.id !== 'string' || !/^[A-Za-z0-9]+$/.test(module.id)) {
      fail(`modules[${index}].id must be a short id such as "05"`);
    }
    if (ids.has(module.id)) fail(`the module id ${module.id} is used twice`);
    ids.add(module.id);
    if (typeof module.name !== 'string' || module.name === '') fail(`module ${module.id} needs a name`);
    if (!globs(module.paths, `module ${module.id}'s paths`)?.length) fail(`module ${module.id} needs at least one path pattern`);
  }
  for (const module of config.modules) {
    if (module.chapter === undefined) continue;
    const host = config.modules.find((candidate) => candidate.id === module.chapter);
    if (!host || host === module) fail(`module ${module.id}'s chapter must be another module's id`);
    if (host.chapter !== undefined) fail(`module ${module.id}'s chapter, ${host.id}, has a chapter of its own`);
  }
  const thresholds = { ...DEFAULT_THRESHOLDS, ...(config.thresholds ?? {}) };
  for (const [key, value] of Object.entries(thresholds)) {
    if (!(typeof value === 'number' && value > 0)) fail(`thresholds.${key} must be a positive number`);
  }
  if (config.since !== undefined && typeof config.since !== 'string') fail('`since` must name a commit');
  if (config.role !== undefined && !ROLES.includes(config.role)) fail(`\`role\` must be one of ${ROLES.join(', ')}`);
  const { review, refactor, ...otherAgents } = config.agents ?? {};
  const count = (value, where) => {
    if (value !== undefined && !(Number.isInteger(value) && value >= 1 && value <= 8)) fail(`${where} must be a whole number from 1 to 8`);
  };
  if (Object.keys(otherAgents).length) fail('`agents` takes only `review` and `refactor`');
  count(review?.count, '`agents.review.count`');
  if (review?.model !== undefined && !REVIEW_MODELS.includes(review.model)) {
    fail(`\`agents.review.model\` must be one of ${REVIEW_MODELS.join(', ')}`);
  }
  count(refactor?.count, '`agents.refactor.count`');
  // The lenses design the change: they keep the session's model, only their number is chosen.
  if (refactor?.model !== undefined) fail('`agents.refactor` takes only a `count`: the lenses run on the session\'s model');
  return {
    include: globs(config.include, '`include`') ?? ['**'],
    exclude: globs(config.exclude, '`exclude`') ?? [],
    since: config.since,
    thresholds,
    modules: config.modules.map(({ id, name, paths, chapter }) => ({ id, name, paths, ...(chapter ? { chapter } : {}) })),
  };
};

/** Each module's files, and its commits and changed lines since its last pass. */
export const measure = (config, docs) => {
  const trailer = docs ? 'Documented' : 'Refactored';
  const commitsDue = docs ? config.thresholds.docsCommits : config.thresholds.commits;
  const shareDue = docs ? config.thresholds.docsShare : config.thresholds.share;
  const modules = config.modules.map((module) => ({ ...module, files: new Map(), commits: new Set(), changed: 0 }));
  // Remembered per path: the history names the same files thousands of times.
  const remember = (find) => {
    const known = new Map();
    return (file) => {
      if (!known.has(file)) known.set(file, find(file));
      return known.get(file);
    };
  };
  const counted = remember((file) => matches(file, config.include) && !matches(file, config.exclude));
  const ownerOf = remember((file) => modules.find((module) => matches(file, module.paths)));
  // The module a file's changes count toward: its owner, or for the
  // documentation, the module whose chapter covers it.
  const countsFor = (owner) => (docs && owner?.chapter ? modules.find((module) => module.id === owner.chapter) : owner);

  const unclaimed = [];
  for (const file of lines(git('ls-files'))) {
    if (!counted(file)) continue;
    const owner = countsFor(ownerOf(file));
    if (owner) owner.files.set(file, { lines: lineCount(file), changed: 0, commits: 0 });
    else unclaimed.push(file);
  }

  const start = config.since ?? lines(git('rev-list', '--max-parents=0', 'HEAD')).at(-1);
  const after = new Map();
  const commitsAfter = (base) => {
    if (!after.has(base)) after.set(base, new Set(lines(git('rev-list', '--no-merges', `${base}..HEAD`))));
    return after.get(base);
  };

  // Newest first, so the first commit naming a module is its last pass. A pass
  // before `since` is ignored: counting starts there.
  const lastPass = new Map();
  const format = `--format=%H %(trailers:key=${trailer},valueonly,separator=%x2C)`;
  for (const line of lines(git('log', `--grep=^${trailer}:`, format))) {
    const [commit, ...rest] = line.split(' ');
    if (commit !== start && !commitsAfter(start).has(commit)) continue;
    for (const id of rest.join(' ').split(',').map((id) => id.trim()).filter(Boolean)) {
      if (!lastPass.has(id)) lastPass.set(id, commit);
    }
  }
  for (const module of modules) {
    module.base = lastPass.get(module.id) ?? start;
    module.baseDate = git('show', '-s', '--format=%as', module.base).trim();
  }

  // Newest first, so a rename is seen before the commits under the older path,
  // and a file's own counts follow it across renames. A module's counts stay
  // with the path each commit changed.
  const renamedTo = new Map();
  const log = git('log', '--no-merges', '--numstat', '--format=%x00%H', `${start}..HEAD`);
  for (const entry of log.split('\0').filter(Boolean)) {
    const [commit, ...changes] = entry.trim().split('\n');
    for (const change of changes.filter(Boolean)) {
      const [added, deleted, path] = change.split('\t');
      const file = currentPath(path);
      const now = renamedTo.get(file) ?? file;
      if (path.includes(' => ')) renamedTo.set(previousPath(path), now);
      if (!counted(file)) continue;
      const module = countsFor(ownerOf(file));
      if (!module || !commitsAfter(module.base).has(commit)) continue;
      const changed = (Number(added) || 0) + (Number(deleted) || 0);
      module.commits.add(commit);
      module.changed += changed;
      const owned = module.files.get(now);
      if (owned) {
        owned.changed += changed;
        owned.commits += 1;
      }
    }
  }

  for (const module of modules) {
    module.lines = [...module.files.values()].reduce((sum, file) => sum + file.lines, 0);
    const bySize = module.lines > 0 ? module.changed / (module.lines * shareDue) : 0;
    module.due = Math.max(module.commits.size / commitsDue, bySize);
  }
  return {
    modules: docs ? modules.filter((module) => !module.chapter) : modules,
    unclaimed,
    ownerOf,
    counted,
    commitsDue,
    shareDue,
    start,
  };
};

const number = (value) => value.toLocaleString('en-GB');

const run = (args, configPath) => {
  const docs = args.includes('--docs');
  const rest = args.filter((arg) => arg !== '--docs');
  if (!existsSync(configPath)) {
    throw new Error(`No configuration at ${configPath}. Write one (docs/configuration.md), or pass --config <file>.`);
  }
  const config = readConfig(readFileSync(configPath, 'utf8'), configPath);
  const { modules, unclaimed, ownerOf, counted, commitsDue, shareDue } = measure(config, docs);
  const [chosen, ...files] = rest;

  if (chosen === '--unclaimed') {
    for (const file of unclaimed) console.log(file);
    return unclaimed.length === 0 ? 0 : 1;
  }
  if (chosen === '--owner') {
    for (const file of files) {
      console.log(`${file}\t${counted(file) ? (ownerOf(file)?.id ?? 'unclaimed') : 'not counted'}`);
    }
    return 0;
  }
  if (chosen) {
    const module = modules.find((candidate) => candidate.id === chosen);
    const hosted = config.modules.find((candidate) => candidate.id === chosen)?.chapter;
    if (!module && hosted) throw new Error(`Module ${chosen} is documented in module ${hosted}'s chapter: --docs ${hosted}.`);
    if (!module) throw new Error(`No module ${chosen}; the ids are ${modules.map((m) => m.id).join(', ')}.`);
    console.log(`${module.id} ${module.name}: changed since ${module.baseDate} (${module.base.slice(0, 7)})\n`);
    console.log(`${'Changed'.padStart(8)} ${'Lines'.padStart(6)}  File`);
    const byChange = [...module.files].sort(([a, x], [b, y]) => y.changed - x.changed || a.localeCompare(b));
    for (const [file, { changed, lines: size }] of byChange) {
      console.log(`${number(changed).padStart(8)} ${number(size).padStart(6)}  ${file}`);
    }
    if (docs && module.commits.size > 0) {
      // Each subject says what became true, so together they are what the chapter may now miss.
      console.log('\nThe commits since, newest first:\n');
      console.log(git('log', '--no-walk', '--format=%h %as %s', ...module.commits).trimEnd());
    }
    return 0;
  }

  const width = Math.min(50, Math.max(6, ...modules.map((module) => module.name.length)));
  console.log(
    `${docs ? 'Documentation, counted from `Documented:` trailers. ' : ''}Due at 100%: ` +
      `${commitsDue} commits, or changed lines equal to ${shareDue * 100}% of the module's size.\n`,
  );
  console.log(`ID  ${'Module'.padEnd(width)} ${'Since'.padEnd(10)} Commits  Changed   Lines  Due`);
  for (const module of [...modules].sort((a, b) => b.due - a.due)) {
    const empty = module.files.size === 0 ? '  owns no file: check its paths' : '';
    console.log(
      `${module.id.padEnd(3)} ${module.name.slice(0, width).padEnd(width)} ${module.baseDate} ` +
        `${String(module.commits.size).padStart(7)} ${number(module.changed).padStart(8)} ` +
        `${number(module.lines).padStart(7)}  ${`${Math.round(module.due * 100)}%`.padStart(4)}` +
        `${module.due >= 1 ? ' due' : ''}${empty}`,
    );
  }
  if (unclaimed.length > 0) {
    console.log(`\n${unclaimed.length} files belong to no module: --unclaimed lists them (METHOD rule 4).`);
  }
  return unclaimed.length > 0 || modules.some((module) => module.files.size === 0) ? 1 : 0;
};

/** The counting checked on a scratch repository, with a rename and a trailer. */
const selfTest = () => {
  const scratch = mkdtempSync(join(tmpdir(), 'modules-self-test-'));
  const home = process.cwd();
  try {
    process.chdir(scratch);
    git('init', '-q', '-b', 'main');
    git('config', 'user.email', 'self-test@example.invalid');
    git('config', 'user.name', 'Self test');
    git('config', 'core.autocrlf', 'false');
    const write = (file, text) => {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, text);
    };
    const commit = (message) => {
      git('add', '.');
      git('commit', '-q', '-m', message);
    };
    const numbered = (count) => Array.from({ length: count }, (_, i) => `line ${i}`).join('\n') + '\n';

    write('a/x.ts', numbered(10));
    write('b/y.ts', numbered(4));
    write('c/z.ts', numbered(1));
    write('docs/notes.md', numbered(3));
    commit('The first commit');
    write('a/x.ts', numbered(12));
    commit('Module a grows');
    write('b/y.ts', numbered(5));
    commit('Module b is tidied\n\nRefactored: b');
    write('b/y.ts', numbered(6));
    commit('Module b grows after its pass');
    git('mv', 'a/x.ts', 'a/w.ts');
    commit('A file of module a is renamed');

    const config = readConfig(
      JSON.stringify({
        include: ['a/**', 'b/**', 'c/**'],
        exclude: ['c/**'],
        thresholds: { commits: 2 },
        modules: [
          { id: 'a', name: 'Module a', paths: ['a/**'] },
          { id: 'b', name: 'Module b', paths: ['b/**'] },
        ],
      }),
      'self-test',
    );
    const { modules, unclaimed } = measure(config, false);
    const [a, b] = modules;
    assert.deepEqual([...a.files.keys()], ['a/w.ts']);
    assert.equal(a.lines, 12);
    assert.equal(a.changed, 2, 'the rename changes no line');
    assert.equal(a.files.get('a/w.ts').commits, 2, 'a file counts the commits that changed it, across its rename');
    assert.equal(a.commits.size, 2, 'the growth and the rename');
    assert.equal(a.due, 1);
    assert.equal(b.commits.size, 1, 'only the commit after its pass');
    assert.equal(b.changed, 1);
    assert.deepEqual(unclaimed, [], 'c/ is excluded, docs/ is not included');

    const docs = measure(config, true).modules[1];
    assert.equal(docs.commits.size, 2, 'no Documented: trailer, so counted from the first commit');

    const shared = readConfig(
      JSON.stringify({
        include: ['a/**', 'b/**'],
        modules: [
          { id: 'a', name: 'Module a', paths: ['a/**'] },
          { id: 'b', name: 'Module b', chapter: 'a', paths: ['b/**'] },
        ],
      }),
      'self-test',
    );
    const [chapter, ...others] = measure(shared, true).modules;
    assert.deepEqual(others, [], 'a module documented in another chapter is not listed with --docs');
    assert.deepEqual([...chapter.files.keys()], ['a/w.ts', 'b/y.ts'], 'its files count toward the chapter');
    assert.equal(chapter.commits.size, 4, "the chapter counts both modules' commits");
    assert.equal(measure(shared, false).modules.length, 2, 'the refactoring counts each module on its own');
    assert.throws(
      () => readConfig('{"modules": [{"id": "a", "name": "A", "chapter": "c", "paths": ["a/**"]}]}', 'x'),
      /another module's id/,
    );

    const loose = readConfig(JSON.stringify({ modules: [{ id: 'a', name: 'Module a', paths: ['a/**'] }] }), 'self-test');
    assert.deepEqual(measure(loose, false).unclaimed, ['b/y.ts', 'c/z.ts', 'docs/notes.md']);

    assert.throws(() => readConfig('{"modules": []}', 'x'), /at least one module/);
    assert.throws(() => readConfig('{"modules": [{"id": "core-api", "name": "A", "paths": ["a/**"]}]}', 'x'), /short id/);
    assert.throws(() => readConfig('{"role": "developer", "modules": [{"id": "a", "name": "A", "paths": ["a/**"]}]}', 'x'), /role/);
    const withAgents = (agents) => readConfig(JSON.stringify({ agents, modules: [{ id: 'a', name: 'A', paths: ['a/**'] }] }), 'x');
    withAgents({ review: { count: 2, model: 'haiku' }, refactor: { count: 1 } });
    assert.throws(() => withAgents({ review: { count: 0 } }), /review\.count/);
    assert.throws(() => withAgents({ review: { model: 'gpt' } }), /review\.model/);
    assert.throws(() => withAgents({ refactor: { model: 'sonnet' } }), /only a `count`/);
    assert.throws(() => withAgents({ lenses: 2 }), /only `review` and `refactor`/);
    assert.throws(
      () => readConfig('{"modules": [{"id": "a", "name": "A", "paths": ["a/**"]}, {"id": "a", "name": "B", "paths": ["b/**"]}]}', 'x'),
      /used twice/,
    );
    assert.equal(currentPath('src/{a => b}/c.ts'), 'src/b/c.ts');
    assert.equal(currentPath('src/{a => }/c.ts'), 'src/c.ts');
    assert.equal(currentPath('a.ts => b.ts'), 'b.ts');
    assert.equal(previousPath('src/{a => b}/c.ts'), 'src/a/c.ts');
    assert.equal(previousPath('src/{ => a}/c.ts'), 'src/c.ts');
    assert.equal(previousPath('a.ts => b.ts'), 'a.ts');
    console.log('modules.mjs self-test passed.');
  } finally {
    process.chdir(home);
    rmSync(scratch, { recursive: true, force: true });
  }
};

const argv = process.argv.slice(2);
const isMain = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) try {
  if (argv.includes('--self-test')) {
    selfTest();
  } else {
    const at = argv.indexOf('--config');
    const given = at >= 0 ? argv[at + 1] : undefined;
    if (at >= 0 && !given) throw new Error('--config needs a file.');
    const args = at >= 0 ? argv.filter((_, index) => index !== at && index !== at + 1) : argv;
    const configPath = given ? resolve(given) : undefined;
    process.chdir(git('rev-parse', '--show-toplevel').trim());
    process.exitCode = run(args, configPath ?? join(process.env.CLAUDE_PROJECT_DIR ?? process.cwd(), '.claude', 'method.json'));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
