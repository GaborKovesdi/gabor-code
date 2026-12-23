---
name: adopt
description: Bring the method into this project at level 2 (the configuration with the module map, the language and the role, and the state documents) in one commit, without overwriting anything the project already has. In a project that has it, bring the configuration and the documents up to the installed version, or change the role.
argument-hint: "[architect | owner | developer]"
disable-model-invocation: true
---

# /adopt

The method brought into a project without losing anything it already has
(COMMANDS.md, `/adopt`; METHOD, "Starting"). This version brings level 2,
record; level 3, enforce, comes with the gate and the hooks it needs (README,
Status). The project's own rules win: where they differ from the method's
defaults, the difference is shown, not overwritten.

Everything written to a file is in the project's file language, English unless
its own rules say otherwise (METHOD rule 11). The module script is
`node "${CLAUDE_PLUGIN_ROOT}/tools/modules.mjs"`, the configuration is described
in `${CLAUDE_PLUGIN_ROOT}/docs/configuration.md`.

What the lead asked for: $ARGUMENTS

## 1. Before anything

- The scripts need Node 22.5 or later: check `node --version`. Without it, tell
  the lead what to install, and stop.
- **`.claude/method.json` exists** with `level` 2 or more: the project has
  adopted the method, so this is an update. Go to [Updating](#updating-an-adopted-project)
  and follow only that.
- **The folder is no git repository**: the method lives in its commits. Offer
  `git init`, and stop if the lead does not want it.
- **The project has no code of its own yet** (an empty folder, or only a readme,
  a licence and settings): it is a *new project*. The rules hold from its first
  commit, and the modules are cut when there is code to cut (METHOD, "Starting").
  Tell the lead so, and follow the steps with what each says for a new project.

**Done when** none of these stopped the adoption.

## 2. The language and the role

The language is the one the lead writes in unless they name another. The role
(METHOD rule 19), unless given above: ask, each in a sentence:

- **architect**: you decide the design; you hear modules, boundaries and
  contracts, with code only as a pointer;
- **owner**: you decide what the product does; you hear what the people using
  it would see or lose, and the technical choices come to you only when they
  change that;
- **developer**: you work on the code too; you hear each change file by file,
  what it did before and does now, why, and its tests, and the code-level
  choices with a real alternative come to you.

From here on, speak to the lead in that language, at that depth.

**Done when** both are known.

## 3. Inventory, read only

What the project already has, each with its path:

- its `CLAUDE.md` (and any it imports), and the rules in it that touch the
  method's: commit messages, language of files, staging, tests;
- `.claude/settings.json`: its hooks and permissions;
- its own skills and agents (`.claude/skills`, `.claude/agents`), and those of
  other plugins that do a job of the method's (a review, a map, a list);
- its git hooks and the tool that manages them, and its CI;
- the documents the method would keep: a list of open work, a map of the code,
  a register of risky places, decision records, reviews, a glossary;
- a draft from an earlier level-1 `/audit` of this repository, in
  `${CLAUDE_PLUGIN_DATA}/audits/<repository folder name>-<date>/` (or the
  system's temporary directory): its `method.json`, its reports, its proposed
  critical paths.

In a new project most of it is missing: look all the same, since a `CLAUDE.md` or
settings may be there before the code.

**Done when** each item has been looked for, and found or not.

## 4. The plan, as a report

One table, each part of level 2 with one of: *keep* (the project has it, and the
configuration points at it through `documents`); *link* (it has it in another
form, such as an issue tracker: nothing is migrated unless asked); *create* (it
is missing); *conflict* (a skill of the same job, a rule that differs, a file
in the way). The parts:

| Part | Default path |
| --- | --- |
| The configuration | `.claude/method.json` |
| The list of open work (METHOD rule 3) | `docs/open-work.md` |
| The map of the modules (rule 4) | `docs/functional-map.md` |
| The register of critical paths (rule 7) | `docs/critical-paths.md` |
| The reviews, decisions and RDRs (rules 6, 10, 16) | `docs/reviews/`, `docs/adr/`, `docs/rdr/` |
| A pointer in `CLAUDE.md` | a section at its end |

A project document kept under another name goes into `documents` instead of
being moved. Level 3 (the gate, the ratchet, the guards) is named as not yet
available.

**Done when** the lead has seen the table.

## 5. The map

**In a new project, skip this step**: nothing is cut in advance, from a plan or a
guess.

- **An earlier audit's draft**: start from its modules; run
  `modules.mjs --config <draft> --unclaimed` and correct the patterns for the
  files added since, until it lists nothing.
- **An existing map in the repository** (a document that cuts the code into
  modules, or a script that assigns files): the same IDs, names and boundaries,
  written as glob patterns.
- **Otherwise**: map the project as
  `${CLAUDE_PLUGIN_ROOT}/skills/audit/mapping.md` says.

Show the lead the modules (ID, name, what it covers, its entry points, its
number of files; to an owner, what a person can do with each).

**Done when** the script lists no unclaimed file, no module owns no file, and
the lead has approved the map.

## 6. The lead decides

Item by item from the plan, and the agents (`agents` in the configuration: how
many review agents at once and on which model, how many refactoring lenses; the
defaults are 4 on `sonnet`, and 4). Nothing is written before this.

Then where the counting starts (`since`); in a new project nothing is set, and the
whole history counts. Run `modules.mjs --config <draft>` and
recommend one: the last commit that reviewed or cleaned up the whole codebase,
if there was one; the current commit, where the whole history leaves most
modules past the warning line, saying that the decay before it is then not
measured; otherwise nothing, the whole history.

Where the project's own rules ask for another language in its files, that is a
*conflict*: the lead's answer goes into `fileLanguage`.

**Done when** every *create* and *conflict* has the lead's answer, and `since` is
settled.

## 7. Applied

An existing file is never overwritten: a new file is created; an existing one is
merged, with the diff shown first. Leave other uncommitted changes in the
working tree alone: they may be another agent's.

**The configuration is written first, alone**: one call in a message of its own,
and no other file is written until its result is back. Claude Code protects the `.claude` folder and
asks the lead before a write there: tell them the question is coming. If it is
refused, write nothing else, show the file's content for them to save, and go on
once it is there, so the project is never left half changed.

- **`.claude/method.json`**: `level: 2`, `language`, `fileLanguage` when it is not
  English, `role`, `agents`, `since` when step 6 settled on one, `documents` for each part kept under another path, `include`,
  `exclude` and `modules` from the map. Check it with `modules.mjs --unclaimed`.
  In a new project, `"modules": []` and `"exclude": ["**/*.md"]`, so that the
  documents are not taken for code, and no `include`: the map sets both later.
- **The list**, when created:

  ```markdown
  # Open work

  ## Known defects

  ### Untriaged

  ### Accepted risks

  ## Refactoring debt

  ## Features and repairs
  ```

  An earlier audit's untriaged defects go under **Untriaged**, in the line of
  METHOD rule 3, their reports copied into the reviews folder.
- **The map**, when created: `# Functional map`, then one row per module:
  `| ID | Module | Covers | Entry points | Latest review |`, the last cell
  linking the report when there is one, `none` otherwise. In a new project, the
  table's heading alone.
- **The register**, when created: `# Critical paths`, then one
  `### CP-NN · <title>` per point the lead approved (an earlier audit's
  proposals, or the few places obviously costly to get wrong), each with
  `Module NN · Reviewers: <names>`, a `Files:` paragraph and a `Net:` paragraph
  of backticked paths. Empty but for its heading when none is approved yet.
- **`CLAUDE.md`**: a section at its end, created with the file if it has none:

  ```markdown
  ## The method

  This project follows gabor-code at level 2 (`.claude/method.json`). The lead
  is <an architect | an owner | a developer>. The state documents: <the list>, <the map>,
  <the register>.
  ```

Then one commit, staged by path, the message written to a file:
"The project follows the method at level 2: …". No push.

**Done when** the commit holds every file the lead approved, and
`modules.mjs` prints the modules from the new configuration, or in a new project
that there are none yet.

## 8. Tell

In the lead's language, at the depth of the role: what was created, kept and
linked; that every new session now starts with the method's rules and the
modules past the warning line; which module is the most due, and that `/audit`
reviews it (the riskiest first, METHOD "Starting"). One revert of the commit
undoes the adoption.

In a new project, instead of the modules: that the rules hold from the next
session on, and that once a first feature works, `/gabor-code:adopt` again cuts
the modules. Until then `/audit` and the blueprint have nothing to work on.

## Updating an adopted project

A new version of the plugin brings its skills, hook and rules by itself. What it
cannot reach is what was written into the project. This step brings that along,
and changes nothing the lead has not approved. The inventory, the map and the
questions of the steps above are not repeated, except the map of a project adopted
before it had code.

1. **Compare, read only**, with the installed version:
   - **the configuration**: run `modules.mjs --unclaimed`. An error names a value or a field
     this version does not take; the files it lists need a module. Then read it
     against `${CLAUDE_PLUGIN_ROOT}/docs/configuration.md`: a field described
     there and absent here is *new*, with what its default does; a field here that
     is not described there is *unknown*. If the error is about a value the
     documentation does describe, the plugin loaded is older than the
     project's configuration: say so, and stop;
   - **the modules, when the list is empty**: with no code yet, that is as it should
     be. With code, *cut the modules* is one of the differences: once the lead
     agrees, step 5 is followed as for any project, `include` and `exclude` set anew
     by its map, and the modules it approves go into the configuration and the map
     document;
   - **the state documents** that `documents` names, or the defaults: each one
     exists, and has the headings and the line shapes of step 7 and METHOD rules 3
     and 7, which the blueprint reads;
   - **`CLAUDE.md`**: its section on the method names the level, the role and the
     paths the configuration has.

   **Done when** each of them has been compared.
2. **Show the differences**, one row each: what it is, what the project has, what
   this version expects, what happens if it stays as it is, and a proposal. A role
   given above that differs from the configuration's is one of them, in both the
   configuration and `CLAUDE.md`. A field left out on purpose works on its default,
   so it is offered, not called missing. With no difference, say that the project
   is up to date, and stop: there is no commit.

   **Done when** each row has the lead's answer.
3. **Apply what was approved**, as step 7 does, the configuration first and alone,
   its result awaited before any other write: a value the project set is never
   replaced by a default, no finding, accepted risk, module ID or register entry is
   dropped or renumbered, and a document whose shape changes keeps every line's
   content. Run `modules.mjs --unclaimed` again. Then one commit of these files,
   staged by path, the message written to a file: "The project's method files match
   gabor-code <version>: …", the version read from
   `${CLAUDE_PLUGIN_ROOT}/.claude-plugin/plugin.json`. No push.

   **Done when** the script stops on nothing, and the commit holds only what was
   approved.
4. **Tell**, as in step 8: what changed, what was left as it was and what that
   means, and that a new session picks up a changed role or language.
