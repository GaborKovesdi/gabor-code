# gabor-code

**An engineering method for Claude Code: every change through one gate, decay measured per module, debt that only goes down.**

The gabor-code method, and a Claude Code plugin that carries it from one project
to the next. [METHOD.md](METHOD.md) is the method, its rules numbered;
[COMMANDS.md](COMMANDS.md) is the four commands that put it to work; everything
else here is how a project follows it.

It is for whoever steers the work while the agents write the code: an
architect, or a product owner who knows the trade's language but decides on the
product. The role picked when the method comes in sets how much of the design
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
| `finish-slice` and the reviewer agents | 2 | planned |
| Hooks and checks: health, command guard, critical paths, ratchet, language, the stop | 5, 7, 8, 9, 11, 12, 13 | planned |
| `adr`, `rdr`, `document-module` | 6 (document), 10, 16 | planned |
| `/plan`, `/refactor` | 6 (refactor), 14, 16, 17 | planned |
| `ui-slice` | 15 | planned |
| `/adopt` | all, by level | planned |

The scripts need Node 22.5 or later.

## Installing

In Claude Code:

```
/plugin marketplace add GaborKovesdi/gabor-code
/plugin install gabor-code@gabor-code
```

The commands are then `/gabor-code:audit` and the rest; where no other command
has the name, the short `/audit` works too.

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
skills/           the commands the lead starts: adopt, plan, audit,
                  refactor; the skills the agent uses when the work calls
                  for them: finish-slice, review-module, document-module,
                  adr, rdr, ui-slice, blueprint
agents/           generic reviewers: architecture, security, tests, intent
hooks/            the health report at session start, the command guard, the
                  notice when a critical path is edited
tools/            the scripts, which /adopt also copies into a project
                  (health, modules, blueprint, critical paths, ratchet,
                  language, fast check), so the pre-commit hook and CI run
                  them without Claude
templates/        the CLAUDE.md skeleton, .claude/method.json, the state
                  documents, the pre-commit hook
```

Skills, agents and hooks come from the plugin, so an update reaches every
project. The hooks run only the plugin's own scripts, which read the project's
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
