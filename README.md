# gabor-code

**Steer AI coding agents on a product that has to last: the agents write the code, you decide, and the code's health is measured, not guessed.**

The gabor-code method, and a Claude Code plugin that carries it from one project
to the next. [METHOD.md](METHOD.md) is the method, its rules numbered;
[COMMANDS.md](COMMANDS.md) is the four commands that put it to work; everything
else here is how a project follows it. In the method, every change passes one
gate, decay is measured per module, and debt only goes down.

**What the plugin does today:** it maps a project into modules, measures their
decay, reviews them, draws their state, and gives every session the rules. It
enforces nothing yet: the gate, the guards and the ratchet are planned
([Status](#status)), and until then the agents keep the rules by themselves.

It is for whoever steers the work while the agents write the code: an
architect, a product owner who knows the trade's language but decides on the
product, or a developer who wants each change explained in the code. The role picked when the method comes in sets how much of the design
reaches the conversation and which technical decisions come to them, while
every record, review and check stays whole (METHOD 19).

## Status

The method is written whole. The plugin is built milestone by milestone, each
tried on a real project before the next.

| Part | Rules | Status |
| --- | --- | --- |
| `/audit`, the `review-module` skill, `tools/modules.mjs` | 3, 4, 5, 6 (review) | 0.2.0 |
| The `blueprint` skill, `tools/blueprint.mjs`: the dated page of the modules and their state | Where knowledge lives | 0.3.0 |
| The role: the conversation at the depth of an architect or an owner, in the skills above | 19 | 0.3.0 |
| The developer's role: each change told file by file, for a programmer | 19 | 0.6.0 |
| The session start: the rules for every change, the language, the role and the modules past the warning line, given to each session | 1, 2, 11, 12, 13, 14, 15, 17, 18, 19 | 0.4.0 |
| `finish-slice` and the reviewer agents | 2 | planned |
| Hooks and checks: health, command guard, critical paths, ratchet, language, the stop | 5, 7, 8, 9, 11, 12, 13 | planned |
| `adr`, `rdr`, `document-module` | 6 (document), 10, 16 | planned |
| `/plan`, `/refactor` | 6 (refactor), 14, 16, 17 | planned |
| `ui-slice` | 15 | planned |
| `/adopt`, level 2: the configuration, the map, the state documents, in one commit | 2, 3, 4, 7, 11, 19 | 0.5.0 |
| `/adopt` again: an adopted project's files brought up to the installed version | all it wrote | 0.6.0 |
| `/adopt` in a new project: the rules from the first commit, the modules once there is code | 4 | 0.6.1 |
| `/adopt`, level 3 | all | planned |

The scripts need Node 22.5 or later, whatever the project's own stack.

## Where it fits

The method reads git history and path patterns, not a language, so the stack
does not matter. The kind of project does:

- **A product that has to last, with several agents on it**, is what it was made
  for: a service, a business system, an extension of an ERP, a desktop or mobile
  app, a library.
- **A prototype, or a project of a few dozen commits**: level 1 at most. Decay is
  measured from history, and there is not enough of it yet.
- **Notebooks and data pipelines**: weakly. Their behaviour is in the data, and a
  notebook's JSON inflates the line counts.
- **One system across several repositories**: each repository on its own; the
  contracts between them are not seen.
- **A team of several leads**: not worked out yet (METHOD, Open questions).

So far it has been tried on one project, a TypeScript monorepo. For an extension
of Business Central, [docs/configuration.md](docs/configuration.md) has patterns
to start from, not tried on a real one yet.

## Installing

In Claude Code:

```
/plugin marketplace add GaborKovesdi/gabor-code
/plugin install gabor-code@gabor-code
```

The commands are then `/gabor-code:adopt`, `/gabor-code:audit` and the rest;
where no other command has the name, the short `/adopt` works too. `/adopt`
writes the configuration, and from then on every session in the project starts
with the method's rules.

## Trying it without installing

Load the plugin for one session only, and run `/audit` at level 1
([COMMANDS.md](COMMANDS.md), `/adopt`): it reads the project and writes its
report outside the repository, so nothing in the project changes.

```
git clone https://github.com/GaborKovesdi/gabor-code
cd <your project>
claude --plugin-dir <path to the clone>
```

## Layout

```
.claude-plugin/   the plugin, its marketplace entry and its icon
METHOD.md         the method, its rules numbered for citing ("METHOD 7")
COMMANDS.md       the steps of /adopt, /plan, /audit and /refactor
docs/             the configuration (configuration.md) and the research behind
                  the rules (research/)
skills/           adopt and audit, the commands the lead starts; review-module and
                  blueprint, the skills the agent uses when the work calls
                  for them
hooks/            the session start, in a project with a configuration
tools/            the scripts: modules, blueprint, session-start
.github/          the scripts' self-tests, run on Linux and Windows at each push
```

To come, as the Status table says: the other commands and skills (adopt's level 3, plan,
refactor, finish-slice, document-module, adr, rdr, ui-slice); `agents/`, the
generic reviewers; more hooks: the health report, the command guard and the
notice on a critical path; more scripts, which `/adopt` copies into a project
so that its pre-commit hook and CI run them without Claude; and `templates/`,
the CLAUDE.md skeleton, the configuration and the state documents.

Skills, agents and hooks come from the plugin, so an update reaches every
project. What `/adopt` wrote into a project does not change with it: run `/adopt`
there again to bring it along. Claude Code updates the plugin by itself only
where auto-update is on for its marketplace (`/plugin`, Marketplaces); otherwise,
`claude plugin marketplace update gabor-code`, then
`claude plugin update gabor-code@gabor-code`. The hooks run only the plugin's own scripts, which read the project's
configuration as data, and do nothing in a project without one. The plugin's
scripts send nothing over the network, and the blueprint page loads nothing
from it. `/audit` of a whole project may run the
project's own read-only dependency audit (`npm audit`, `pnpm audit`,
`cargo audit`, `pip-audit`), which asks that ecosystem's registry about the
project's dependencies.

## Beside other plugins

The method needs no other plugin. `ui-slice` builds on the official
`frontend-design` plugin for a design direction (METHOD 15). A plugin that sets
one coding style for a whole session works against METHOD 15, which exempts the
interface from the minimal-code rule: turn such a plugin off in a project that
follows the method.

## License

[MIT](LICENSE).
