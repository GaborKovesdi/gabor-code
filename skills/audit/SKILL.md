---
name: audit
description: Review the whole project, or the modules you pick, and record the findings. Maps the project into functional modules first when it has no map. Without the method's configuration it only reads, and writes its report outside the repository.
argument-hint: "[module ids | most due N | all]"
disable-model-invocation: true
---

# /audit

The whole project, or the modules the lead picks, reviewed and recorded
(COMMANDS.md, `/audit`; METHOD rules 3, 4, 6 and 7). It repairs nothing.

Speak to the lead in the project's language (`language` in
`.claude/method.json`; without it, the language the lead writes in), at
the depth of their `role` (METHOD rule 19): an architect hears modules,
boundaries and contracts, with code only as a pointer; a developer, the files,
functions and tests, with `file:line`; an owner, what the people
using the product would see or lose. The record is written in full whatever the role.
Everything written to a file is in the configuration's `fileLanguage`, English
when left out (METHOD rule 11).

The module script is `node "${CLAUDE_PLUGIN_ROOT}/tools/modules.mjs"`, the
configuration is described in `${CLAUDE_PLUGIN_ROOT}/docs/configuration.md`, and
each module's review follows `${CLAUDE_PLUGIN_ROOT}/skills/review-module/SKILL.md`.

What the lead asked for: $ARGUMENTS

## 1. The level, and where the record goes

The scripts need Node 22.5 or later: check `node --version` first. Without it,
tell the lead what to install, and stop.

- **`.claude/method.json` exists**: its `level` (2 or 3). The record goes into
  the project's documents, and the audit commits it. Leave other uncommitted
  changes in the working tree alone: they may be another agent's.
- **It does not**: level 1. Tell the lead that nothing will be written into
  the repository. The output folder is
  `${CLAUDE_PLUGIN_DATA}/audits/<repository folder name>-<YYYY-MM-DD>/`; if that
  variable was not filled in, a folder of the same name in the system's temporary
  directory. Create it, and name its full path to the lead. Unless their
  request makes it plain, ask their role (architect, owner or developer, each in a
  sentence); it goes into the draft configuration.

**Done when** the level and the role are known and, at level 1, the output
folder exists.

## 2. The map

- **With a configuration**: run the script with `--unclaimed`. Each file it
  lists is given a module: propose the pattern changes, and once the lead
  approves them, they go into `.claude/method.json` with the audit's commit.
  Where `modules` is still empty (a project adopted before it had code), say that
  `/gabor-code:adopt` cuts the modules first, and stop.
- **Without one** (level 1), draft it as `<output folder>/method.json`:
  - an existing map in the repository (a document that cuts the code into
    modules, or a script that assigns files to them) is used as it is: the same
    IDs, names and boundaries, written as glob patterns. It is not replaced;
  - otherwise, map the project as [mapping.md](mapping.md) says.

  Then run the script with `--config <draft> --unclaimed` and correct the
  patterns until it lists nothing and no module is flagged as owning no file.
  Show the lead the modules (ID, name, what it covers, its entry points,
  its number of files) and wait for their approval. To an owner, each module is
  what a person can do with it; its patterns stay in the draft unless asked.

**Done when** every counted file has a module, and the lead has approved the
map.

## 3. The choice

Run the script (with `--config <draft>` at level 1) for each module's due
percentage. Add each module's latest review (the map's cell, or the reports in
the reviews folder) and its untriaged defects (the list). Show them in one table,
the most due first.

Take the choice from what the lead asked for above; without it, ask: some
module IDs, the most due few, or all. Then the agents, from `agents.review` in
the configuration; where it is not set, ask how many review agents may run at
once and on which model (`haiku`, `sonnet`, `opus` or `fable`; 4 on `sonnet`
by default), and write the answer into the configuration, or the draft at
level 1. Say how many rounds it takes, and confirm before starting.

**Done when** the modules to review are settled.

## 4. The reviews

For each module chosen, one agent, a round at a time. A round is at most
`agents.review.count` agents (4 when left out), the passes across the project
below included, and each is started with `model:` set to `agents.review.model`
(`sonnet` when left out) and `effort: medium`: it reads code, it does not
design. A round interrupted
for long (a usage limit, a night) is not resumed: its unfinished agents are
started afresh, since waking one reloads all it had read and pays for it again.
Each brief carries:

- "Read `${CLAUDE_PLUGIN_ROOT}/skills/review-module/SKILL.md` and follow it for
  module `<id>`, under /audit";
- the configuration's path (`--config <draft>` at level 1), and where the report
  goes: the output folder at level 1, the reviews folder at level 2 or 3;
- that it edits no file but its report, and returns its summary, the report's
  path, the list lines, the map cell and the changes to the critical paths
  register.

**The whole project** adds four agents across the modules, in rounds of their
own after the modules' rounds, each the project's own specialist for the pass where it has one (in
`.claude/agents`, or from another plugin: a security reviewer, an architecture
guard), a general agent with the brief below otherwise:

- **architecture**: the layers and the direction of dependencies against the
  project's rules and any boundary check it runs; vendor types crossing a
  boundary; coupling that would force a rewrite;
- **security**: authentication, who may read and write each kind of data across
  modules, what a stranger can reach, injection, secrets in the repository;
- **dependencies**: the manifests and lockfiles, and the ecosystem's own
  read-only audit command where one is available (`npm audit`, `pnpm audit`,
  `cargo audit`, `pip-audit`, `dotnet list package --vulnerable`,
  `composer audit`, `govulncheck ./...`, `bundle audit`). Nothing is
  installed or upgraded. Where the ecosystem has no such command, the pass lists
  the dependencies and their versions, and says that no advisory source was
  read;
- **critical paths**: a proposed register (METHOD rule 7) of the places where a
  mistake leaks another person's data, opens a credential, doubles or loses a
  record, deletes for good, or stops production, each with its files, its tests
  and the reviewers it needs.

Their findings take the ID of the module that owns the file
(`modules.mjs --owner <file>`).

**Done when** every chosen module, and for the whole project every pass across
them, has returned.

## 5. The record

**At level 1**, write `<output folder>/README.md`: the date, the commit, the
level; a table of the modules reviewed with their findings by priority; every
P1 in a sentence; links to each module's report and to the passes across them;
the draft configuration; the proposed critical paths. Nothing in the repository
changes.

**At level 2 or 3**, write what the reviews returned into the shared files once:
the list's **Untriaged** lines, the map's latest-review cells, and the register's
changes once the lead has approved them. Then one commit of the reports and
these files, staged by path, the message written to a file: "Modules 05, 07 and
09 have a review: …". No code, no push.

**At every level**, draw the blueprint last, so it shows the findings just
recorded: `node "${CLAUDE_PLUGIN_ROOT}/tools/blueprint.mjs" --config <the
configuration> --out <folder>`, into the output folder at level 1 (the README
links it), and at level 2 or 3 where the `blueprint` skill keeps them.

**Done when** every finding is in a report, every defect is on the list or, at
level 1, in the README, and the blueprint is drawn.

## 6. Tell

In the project's language, at the depth of the role: the findings of each
module by priority, each P1 in a sentence (to an owner, by its effect; to a developer, with its
`file:line`, trigger and proposed change), which
one to repair first, and where the record and the blueprint
are. At level 1, say
that nothing in the repository changed, and that `/adopt` would bring the map and
the findings into the project.
