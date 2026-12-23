---
name: review-module
description: Review one functional module end to end and record what it finds: its files, its earlier reviews and open findings, a success, a refusal, a retry and two requests at once followed through every layer, findings with IDs and priorities, a report, and a line per finding on the list of open work. Use when /audit reviews a module, when a module is due and has no review, or when the lead asks to review a module or area, or "what is wrong with X". Reviews and records; repairs nothing.
---

# Reviewing one module

A review finds what is wrong while it is still cheap, and leaves it where the
next piece of work will see it: the list of open work (METHOD rule 3). It changes
no code. The repairs come later, each in a commit of its own with a `Fixes:`
trailer.

Speak to the lead in the project's language (`language` in
`.claude/method.json`; without it, the language the lead writes in), at
the depth of their `role` (METHOD rule 19): an architect hears modules,
boundaries and contracts, with code only as a pointer; a developer, the files,
functions and tests, with `file:line`; an owner, what the people
using the product would see or lose.
Everything written to a file is in the configuration's `fileLanguage`, English
when left out (METHOD rule 11).

**Where things are.** The configuration is `.claude/method.json`
(`${CLAUDE_PLUGIN_ROOT}/docs/configuration.md`); its `documents` say where the
map, the list, the reviews and the critical paths are kept. The module script is
`node "${CLAUDE_PLUGIN_ROOT}/tools/modules.mjs"`. Under `/audit` at level 1 you
are given a draft configuration and an output folder instead: pass
`--config <draft>` to the script, and write nothing into the repository.

## 1. Read before looking at code

- The module's entry in the map: what it covers, its entry points, and who owns
  the shared files it touches.
- Its earlier reviews: the reports in the reviews folder whose names start with
  its ID, and any outside reviewer's reports of it.
- Its lines on the list: known defects, accepted risks with what would reopen
  them, refactoring debt. A known finding is not found again: say whether it
  still holds.
- The project's rules (`CLAUDE.md`), the decisions its features cite (ADRs,
  RDRs), and its entries in the critical paths register.

**Done when** every one of these that exists has been read, and the known
findings are listed with their IDs and whether each still holds.

## 2. Follow the module through every layer

`modules.mjs <id>` lists its files, the most changed first. Start from its entry
points (pages and their actions, routes and handlers, commands, jobs and timers)
and follow four actions all the way down and back: **a success, a refusal, a
retry, and two at once.** Through every layer the project has: the interface,
the contract, the route, the use case and its ports, the repository, the schema
as it stands (a schema snapshot where the project keeps one, rather than the
migrations), and the background work.

Hold each layer to the project's own rules first, then to these:

- who may read or write each row it touches, and whether the storage itself
  enforces it;
- validation at every trust boundary;
- what a retry or a duplicate request does, and whether external writes are
  idempotent;
- what two requests at once do: locks, unique constraints, the order of writes;
- error handling that prevents data loss;
- secrets, tokens and personal data that could reach a log;
- the tests: what they assert, not what their names say (METHOD rule 17);
- each `// limit:` marker in its files (METHOD rule 14), and each `shortcut:`
  comment another tool left in their place: one whose condition has arrived is
  a finding.

A large file is a place to look, not a finding. Where a part of the module has
a specialist (its SQL, its authentication path, a provider's API), a reviewer
agent takes that part at the same time, read only, in one message: the
project's own agent for it where there is one (in `.claude/agents`, or from
another plugin), a general reviewer otherwise. Their findings join yours under
the same IDs. Each runs on `agents.review.model` from the configuration
(`sonnet` when left out). Under /audit, start no agent: read that part
yourself, since the audit already runs its reviews at once.

**Done when** each of the four actions has been followed from every entry point
to storage and back, or the report says which could not be and why.

## 3. Write each finding

- **ID**: the module's next free number after every ID in its reports, on
  the list and in the history's `Fixes:` trailers
  (`git log --grep="^Fixes: M05-" --format=%B`), since an ID is never used twice: `M05-04`, or `M05-01` for a module never reviewed.
- **Priority** (METHOD rule 2): **P1** is harm that cannot be taken back: it
  reads or writes another person's data, breaks authentication or who may read
  a row, opens a credential, loses data or leaves it wrong for good (a record
  doubled or lost, a sum posted wrong), puts a secret or personal data in a
  log, stops production from starting, or breaks a security rule of the
  project; **P2** is a defect to repair; **P3** is worth knowing.
- **Evidence**: `file:line` at the commit reviewed, the effective SQL included.
- **Trigger and impact**: what input, timing or failure produces it, and who
  sees what, the impact in words a person using the product would follow (METHOD
  rule 19). Say "read from the source, not reproduced" unless you ran it.
- **Proposed change**, and its **acceptance cases**: the cases that fail today.

A product question is a question, not a defect. A refactoring proposal is kept
apart from the defects.

**Done when** every finding has all five parts.

## 4. Record it

A report is a new file each time: an earlier one is never overwritten or renamed,
since the list links to it and its IDs live there. A second one on the same day
ends in `-2`.

**Under `/audit`**, write only the report, where the audit says: its output
folder at level 1, the reviews folder at level 2 or 3, as
`<id>-<module-slug>-<YYYY-MM-DD>.md`
in the shape of [report-template.md](report-template.md). Return to the audit the
list lines, the map cell and the changes to the critical paths register, as text:
the audit writes the shared files once, so reviews running at the same time do
not overwrite each other. At level 1 nothing goes into the repository.

**Reviewing on its own, at level 2 or 3:**

1. The report: `<reviews folder>/<id>-<module-slug>-<YYYY-MM-DD>.md`, in the
   shape of [report-template.md](report-template.md).
2. The list: each defect under **Known defects → Untriaged**, one line,
   `- **M05-04** · P2 · 05 — <one sentence> ([report](<link>))`; each refactoring
   proposal under **Refactoring debt**; a known defect found repaired leaves the
   list.
3. The map: the module's latest-review cell points at the report.
4. The critical paths register: the module's entries corrected to what the
   review saw, and an entry proposed for a place as costly to get wrong as those
   listed (METHOD rule 7).
5. One commit with only these files, staged by path, the message written to a
   file: "Module 05 has a review: …". No code, no push.

**Done when** every finding is in the report, and every defect is on the list or
in what is returned to the audit.

## 5. Tell

In the project's language, at the depth of the role: how many findings of each
priority, each P1 in a sentence, and which one to repair first; to a developer,
each P1 and P2 with its `file:line`, trigger and proposed change. Under `/audit`, return this summary and
the report's path to the audit instead of the lead.
