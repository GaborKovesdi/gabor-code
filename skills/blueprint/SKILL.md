---
name: blueprint
description: Draw the project's blueprint, one dated HTML page of its functional modules, which of them change together, how far each is due, and each one's findings, accepted risks, critical points, reviews and chapter. Use when the lead asks for the blueprint, an overview or a map of where the code stands, or how it stood on an earlier date.
argument-hint: "[folder to write it to]"
---

# Blueprint

A view of the state documents and the history, never a place where a fact
lives (METHOD, "Where knowledge lives"). The script draws it; this skill finds
its configuration, runs it and says what it shows. Nothing in the repository
changes.

Speak to the lead in the project's language (`language` in
`.claude/method.json`; without it, the language the lead writes in), at
the depth of their `role` (METHOD rule 19).

What the lead asked for: $ARGUMENTS

1. **The configuration.** `.claude/method.json` in the project. Without it,
   the newest draft an `/audit` left at level 1:
   `${CLAUDE_PLUGIN_DATA}/audits/<repository folder name>-<date>/method.json`.
   Without either, the project has no map yet: say that `/audit` makes one, and
   stop.
2. **The folder.** The one the lead named above; otherwise
   `${CLAUDE_PLUGIN_DATA}/blueprints/`, or, if that variable was not filled in,
   a `blueprints` folder in the system's temporary directory. Earlier blueprints
   stay there, each named by its date and commit.
3. **Draw it:**
   `node "${CLAUDE_PLUGIN_ROOT}/tools/blueprint.mjs" --config <configuration> --out <folder>`.
   It prints the page's path. If it stops on the configuration, show its message:
   it names what is wrong. A line it reports without a finding ID is on the list
   but not on the page: name each to the lead.
4. **Tell**, in a few lines: the page's full path; how many modules are due, and
   the most due; the open findings by priority, each P1 by its ID; and that the
   page loads nothing from the network but holds the findings, so it is shared
   only where they may be read. Offer to open it in the browser.

**Done when** the page exists and the lead has its path.
