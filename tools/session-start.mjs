#!/usr/bin/env node
/**
 * What every session of a project that follows the method starts with: the
 * rules that hold for every change, the lead's language and role, and the
 * modules past the warning line (METHOD rules 13 and 19). The plugin's
 * SessionStart hook runs it; its output becomes the session's context.
 *
 * The rules are cut from METHOD.md by their headings, so there is one source;
 * those that apply only at a certain moment are given in a sentence, to be read
 * then. What this version does not enforce yet is said, so that no agent leans on
 * a hook that is not there.
 * Claude Code passes on only a short preview of a hook's output above 10,000
 * characters, so the whole stays under that.
 * The rest of the method is read by the skills when the work calls for it.
 *
 *   node session-start.mjs               in the project's folder
 *   node session-start.mjs --self-test   checks the cutting
 *
 * Silent in a project without `.claude/method.json`. It never fails a session:
 * whatever goes wrong is said in a line.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Every change: the slice, the gate, the shared tree, the smallest change, the interface, tests, bugs. */
const RULES = [1, 2, 12, 14, 15, 17, 18];
/** Given in a sentence under their heading, the rest read from METHOD.md when it applies. */
const IN_SHORT = {
  2: 'Before every commit: the fast check, then read-only reviewers on two axes (the project\'s standards; the sentence and the plan), then triage. A P1 is repaired before the commit, never listed.',
  15: 'What a person sees and touches is held to a design standard, not to rule 14: a direction before code, the house components first, every state designed (loading, empty, error, narrow, dark, keyboard), and looked at in screenshots before it is done. The data and logic behind it stay under rule 14.',
  18: 'Before any theory, a command that reproduces the bug; then several hypotheses, each with a prediction, one change per experiment, and a test that locks the repair in.',
};
const LIMIT = 10_000;
const MOST_MODULES = 5;
const ROLE = {
  architect: 'an architect: speak of modules, boundaries and contracts; code only as a pointer',
  owner: 'an owner: speak of what the people using the product would see or lose',
  developer:
    'a developer: after a change, go file by file with `file:line` links: what each function did before and does now, why this way, ' +
    'the signatures, types and data changed, the callers affected, the tests and the cases they cover; ' +
    'bring them code-level choices with a real alternative (a dependency, a new pattern, a public signature, the schema)',
};

/** The sections `### <n>. …` of the method, each up to the next heading of its level or above. */
export const cutRules = (method, numbers) => {
  const sections = method.split(/^(?=#{2,3} )/m);
  return numbers.map((n) => {
    const section = sections.find((text) => text.startsWith(`### ${n}. `));
    if (!section) throw new Error(`METHOD.md has no rule ${n}`);
    return section.trimEnd();
  });
};

const methodPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'METHOD.md');

/** The language, the role and the rules: everything but the modules. */
const opening = (method, { language, fileLanguage, role, level }) => [
  '# The method (gabor-code), in force in this project',
  '',
  `Speak with the lead in ${language ?? 'the language they write in'} (rule 11); every file is written in ${fileLanguage ?? 'English'}.`,
  `The lead is ${ROLE[role] ?? ROLE.architect} (rule 19); the record stays whole whatever the role.`,
  `The whole method is in ${methodPath}. Read its rule 2 before a commit, rule 15 before work on the interface and rule 18 before diagnosing a bug: they are in short here.`,
  `The project is at level ${level ?? 2}. This version of the plugin enforces nothing: no hook refuses a command or a commit, whatever a rule below says, so hold to the rules yourself. ` +
    'For rule 2, the fast check is the project\'s own quick checks, and the reviewers are its own agents (`.claude/agents`), or general read-only ones.',
  '',
  cutRules(method, RULES)
    .map((section, i) => (IN_SHORT[RULES[i]] ? `${section.split('\n')[0]}\n\n${IN_SHORT[RULES[i]]}` : section))
    .join('\n\n'),
  '',
];

/** The modules past the warning line, the most due first. */
const pastLines = (past, stop) => [
  '## Modules past the warning line (rule 13)',
  '',
  past.length === 0
    ? 'None.'
    : `A task in one of them says so first. Above ${stop}%, a feature commit there carries \`Deferred: <reason>\`.`,
  ...past.slice(0, MOST_MODULES).map((module) => `- ${module.id} ${module.name}: ${Math.round(module.due * 100)}% due`),
  ...(past.length > MOST_MODULES ? [`- and ${past.length - MOST_MODULES} more: \`tools/modules.mjs\` lists them`] : []),
];

/** A new project: no module yet, and once there is code, a word that it can be cut. */
const uncutLines = (files) => [
  '## Modules (rule 4)',
  '',
  files === 0
    ? 'None yet: there is no code to cut.'
    : `None yet, and ${files} files belong to none. Once a first feature works, tell the lead that the modules can be cut: they start \`/gabor-code:adopt\` again for it.`,
];

const selfTest = () => {
  const method = '# M\n\n## The rules\n\n### 1. One\n\na\n\n### 2. Two\n\nb\n- c\n\n### 12. Twelve\n\nd\n\n## Roles\n\ne\n';
  assert.deepEqual(cutRules(method, [1, 12]), ['### 1. One\n\na', '### 12. Twelve\n\nd']);
  assert.throws(() => cutRules(method, [3]), /no rule 3/);
  const real = readFileSync(methodPath, 'utf8').replace(/\r\n/g, '\n');
  for (const [i, section] of cutRules(real, RULES).entries()) {
    assert.match(section, new RegExp(`^### ${RULES[i]}\\. `));
    assert.doesNotMatch(section.slice(4), /^#{2,3} /m, `rule ${RULES[i]} stops at the next heading`);
  }
  const many = Array.from({ length: 30 }, (_, i) => ({ id: `${i}`, name: 'A module with quite a long name, as they come', due: 9 }));
  for (const role of Object.keys(ROLE)) {
    const size = [...opening(real, { language: 'Hungarian', role }), ...pastLines(many, 200)].join('\n').length;
    // 500 to spare, for a longer install path or module names.
    assert.ok(size < LIMIT - 500, `the output for ${role} is ${size} characters: shorten a rule, or Claude sees only a preview`);
  }
  const said = opening(real, { language: 'Hungarian', fileLanguage: 'German', level: 2 }).join('\n');
  assert.match(said, /every file is written in German/);
  assert.match(said, /at level 2\. This version of the plugin enforces nothing/);
  assert.match(pastLines(many, 200).at(-1), /and 25 more/);
  assert.match(uncutLines(0).at(-1), /no code to cut/);
  assert.match(uncutLines(3).at(-1), /3 files belong to none/);
  console.log('session-start.mjs self-test passed.');
};

const main = async () => {
  const project = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const configPath = join(project, '.claude', 'method.json');
  if (!existsSync(configPath)) return;
  const out = [];
  try {
    const raw = JSON.parse(readFileSync(configPath, 'utf8'));
    out.push(...opening(readFileSync(methodPath, 'utf8').replace(/\r\n/g, '\n'), raw));

    process.chdir(project);
    // Imported here: it needs Node 22.5, and the rules above must arrive without it.
    const { git, readConfig, measure } = await import('./modules.mjs');
    // The patterns start at the repository's root, which may be above the project's folder.
    process.chdir(git('rev-parse', '--show-toplevel').trim());
    const config = readConfig(JSON.stringify(raw), configPath);
    // shortcut: walks the whole history at every start; cache by HEAD if a large repository makes the start slow.
    const { modules, unclaimed } = measure(config, false);
    const past = modules.filter((module) => module.due * 100 >= config.thresholds.warn).sort((a, b) => b.due - a.due);
    out.push(...(modules.length === 0 ? uncutLines(unclaimed.length) : pastLines(past, config.thresholds.stop)));
  } catch (error) {
    out.push(`(session-start: ${error.message.split('\n')[0]})`);
  }
  console.log(out.join('\n'));
};

if (process.argv.includes('--self-test')) selfTest();
else await main();
