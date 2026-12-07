#!/usr/bin/env node
/**
 * What every session of a project that follows the method starts with: the
 * rules that hold for every change, the lead's language and role, and the
 * modules past the warning line (METHOD rules 13 and 19). The plugin's
 * SessionStart hook runs it; its output becomes the session's context.
 *
 * The rules are cut from METHOD.md by their headings, so there is one source.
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
const ROLE = {
  architect: 'an architect: speak of modules, boundaries and contracts; code only as a pointer',
  owner: 'an owner: speak of what the people using the product would see or lose',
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

const selfTest = () => {
  const method = '# M\n\n## The rules\n\n### 1. One\n\na\n\n### 2. Two\n\nb\n- c\n\n### 12. Twelve\n\nd\n\n## Roles\n\ne\n';
  assert.deepEqual(cutRules(method, [1, 12]), ['### 1. One\n\na', '### 12. Twelve\n\nd']);
  assert.throws(() => cutRules(method, [3]), /no rule 3/);
  const real = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'METHOD.md'), 'utf8');
  for (const [i, section] of cutRules(real, RULES).entries()) {
    assert.match(section, new RegExp(`^### ${RULES[i]}\\. `));
    assert.doesNotMatch(section.slice(4), /^#{2,3} /m, `rule ${RULES[i]} stops at the next heading`);
  }
  console.log('session-start.mjs self-test passed.');
};

const main = async () => {
  const project = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const configPath = join(project, '.claude', 'method.json');
  if (!existsSync(configPath)) return;
  const out = ['# The method (gabor-code), in force in this project', ''];
  try {
    const raw = JSON.parse(readFileSync(configPath, 'utf8'));
    const role = ROLE[raw.role] ?? ROLE.architect;
    out.push(
      `Speak with the lead in ${raw.language ?? 'the language they write in'} (rule 11); every file is written in English.`,
      `The lead is ${role} (rule 19); the record stays whole whatever the role.`,
      'The rest of METHOD.md is read when the work calls for it, by the skills.',
      '',
    );
    const method = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'METHOD.md'), 'utf8');
    out.push(cutRules(method, RULES).join('\n\n'), '');

    process.chdir(project);
    // Imported here: it needs Node 22.5, and the rules above must arrive without it.
    const { readConfig, measure } = await import('./modules.mjs');
    const config = readConfig(JSON.stringify(raw), configPath);
    // shortcut: walks the whole history at every start; cache by HEAD if a large repository makes the start slow.
    const past = measure(config, false)
      .modules.filter((module) => module.due * 100 >= config.thresholds.warn)
      .sort((a, b) => b.due - a.due);
    out.push('## Modules past the warning line (rule 13)', '');
    if (past.length === 0) out.push('None.');
    for (const module of past) {
      const percent = Math.round(module.due * 100);
      const stop = percent > config.thresholds.stop ? ' (above the stop: a feature commit here needs `Deferred: <reason>`)' : '';
      out.push(`- ${module.id} ${module.name}: ${percent}% due${stop}. A task in it says so first.`);
    }
  } catch (error) {
    out.push(`(session-start: ${error.message.split('\n')[0]})`);
  }
  console.log(out.join('\n'));
};

if (process.argv.includes('--self-test')) selfTest();
else await main();
