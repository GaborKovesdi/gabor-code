# The project's configuration

A project that follows the method at level 2 or 3 (COMMANDS.md, `/adopt`) keeps
its settings in `.claude/method.json`. At level 1 nothing is written into the
project: `/audit` keeps a draft of the same file outside the repository and
passes it to the scripts with `--config <file>`.

The plugin's scripts read it as data and check its shape before using it, so a
mistake is named instead of miscounted: a field they do not know is an error,
not ignored. Every field but `modules` is optional.
The fields for the check commands, the reviewers, the interface, the ratchet and
the guarded commands (METHOD, "What a project configures") arrive with the parts
of the plugin that use them (README, Status).

```json
{
  "level": 2,
  "language": "Hungarian",
  "fileLanguage": "English",
  "role": "owner",
  "agents": { "review": { "count": 4, "model": "sonnet" }, "refactor": { "count": 4 } },
  "include": ["apps/**", "packages/**", "scripts/**"],
  "exclude": ["packages/db/prisma/migrations/**", "**/*.snap"],
  "since": "4f2a9c1",
  "thresholds": { "commits": 30, "share": 1, "docsCommits": 20, "docsShare": 0.5, "warn": 150, "stop": 200 },
  "documents": {
    "openWork": "docs/open-work.md",
    "map": "docs/functional-map.md",
    "reviews": "docs/reviews",
    "criticalPaths": "docs/critical-paths.md",
    "decisions": "docs/adr",
    "refactoringDecisions": "docs/rdr",
    "technical": "docs/technical",
    "glossary": "GLOSSARY.md"
  },
  "modules": [
    { "id": "01", "name": "Sign-in and account security", "paths": ["apps/web/src/app/(auth)/**", "**/session*", "**/password*"] },
    { "id": "02", "name": "Billing and invoices", "paths": ["apps/web/src/app/billing/**", "**/invoice*", "**/invoice*/**"] },
    { "id": "03", "name": "Legal pages and consent", "chapter": "04", "paths": ["apps/web/src/app/(legal)/**", "**/consent*"] },
    { "id": "04", "name": "Shared web shell", "paths": ["apps/web/**"] }
  ]
}
```

## Fields

- **`level`**: the level adopted, 1 to 3 (COMMANDS.md, `/adopt`). Without the
  file, a project is at level 0 or 1.
- **`language`**: the language the agents speak with the lead (METHOD rule
  11). It does not change the language of the files. Without it, the agents
  answer in the language the lead writes in.
- **`fileLanguage`**: the language everything in the repository is written in
  (METHOD rule 11), for a project whose own rules ask for another than English;
  `English` when left out. The headings and labels the scripts read in the state
  documents (`## Known defects`, `### Untriaged`, `Accepted on`, `Files:`) stay
  English.
- **`role`** (METHOD rule 19): `architect`, `owner` or `developer`. It sets how much of
  the design reaches the conversation, and which technical decisions come to
  the person; every file is written in full whatever it says. `architect` when
  left out.
- **`agents`**: how many subagents run at once, and on which model, so the
  lead can spend tokens as they choose. `review.count` is the most review
  agents `/audit` runs in one round, its passes across the project included;
  `review.model` is their model: `haiku`, `sonnet`, `opus` or `fable`.
  `refactor.count` is the most refactoring lenses run at once (METHOD rule 6);
  the lenses design the change, so they keep the session's model and take no
  `model`. Each count is 1 to 8. The defaults are those shown.
- **`include`**: the files the map covers, as glob patterns; all tracked files
  when left out. Documentation, generated files and fixtures usually stay
  outside.
- **`exclude`**: files inside `include` that are never counted, such as applied
  migrations, generated code, snapshots and legal texts: they are never
  refactored.
- **`since`**: the commit the counting starts from, for a module that has not
  had a pass yet; the first commit when left out. A pass recorded before it is
  ignored. Set it to the last commit that reviewed or cleaned up the whole
  codebase, if there was one. Where the whole history leaves nearly every module
  due, so that the count no longer tells them apart, set it to the commit the
  method was adopted at: the decay before it is then not measured.
- **`thresholds`** (METHOD rules 5 and 13): a module is due once `commits`
  commits changed it since its last `Refactored:` trailer, or once the lines they
  changed reach `share` times its size (METHOD rule 5 says which lines count); its documentation once `docsCommits`
  commits or `docsShare` times its size changed since its `Documented:` trailer.
  At `warn` percent a task in the module says so first; above `stop` percent a
  feature commit in it needs `Deferred: <reason>`. The defaults are those shown.
- **`documents`**: where the state documents are (METHOD, "Where knowledge
  lives"). The defaults are those shown; a project that keeps one elsewhere, or
  calls it something else, names it here instead of moving it.
- **`modules`** (METHOD rule 4): the functional modules, each with a stable `id`
  (letters and digits, so that a finding's ID, `M05-04`, reads one way; two
  digits by convention), a `name`, and the
  glob patterns of its `paths`. A module too small for a chapter of its own
  names the module whose chapter covers it in `chapter`: its refactoring is
  counted on its own, its documentation with that module's (`--docs`), so a
  change to it brings that chapter closer to due. That module cannot have a
  `chapter` itself. In a new project the list is empty, `[]`, until there is code
  to cut: nothing is counted, and each session is told how many files belong to no
  module yet.

## How a file finds its module

A file counts when it matches `include` and not `exclude`. It belongs to the
**first** module, in the order listed, with a pattern that matches it, so the
list runs from the most specific module to the most general. A counted file no
module claims fails the check (`modules.mjs --unclaimed`): there is no
catch-all, so a new file is given its module in the commit that adds it.

Patterns are matched by Node's `path.matchesGlob` against the path from the
repository root, with forward slashes:

| Pattern | Matches |
| --- | --- |
| `apps/admin/**` | everything under a folder |
| `**/session*` | a file whose name starts with `session`, anywhere |
| `**/invoice*/**` | everything under a folder whose name starts with `invoice`, anywhere |
| `**/*.{ts,tsx}` | either extension |
| `apps/web/src/app/[[]id[]]/**` | a folder literally named `[id]`: square brackets are a character class, so each is written as `[[]` and `[]]` |
| `**/.eslintrc` | a file whose name starts with a dot: `*` and `**` never match a leading dot unless the pattern has one |

## An extension of Business Central

Patterns to start from, not tried on a real project yet. Counting only the AL
source keeps the generated translations (`.xlf`) and the report layouts
(`.rdl`, `.rdlc`, `.docx`, `.xlsx`) out, whose lines would drown the code's:

```json
"include": ["**/*.al"],
"exclude": ["**/*.PermissionSet.al"]
```

A module's patterns follow the feature through its objects: a feature's folder
(`src/Payments/**`), or its objects' names (`**/*Payment*.al`) where the folders
are by object type.

## Checking it

```
node "<plugin>/tools/modules.mjs"               every module, the most due first
node "<plugin>/tools/modules.mjs" 05            one module's files
node "<plugin>/tools/modules.mjs" --unclaimed   the files no module claims
node "<plugin>/tools/modules.mjs" --self-test   the script itself, on a scratch repository
node "<plugin>/tools/blueprint.mjs" --out <dir> the blueprint, drawn from all of it
```

A module that owns no file is flagged too: a pattern that stopped matching would
hide its changes in another module. So is a trailer that names no module
(`Refactored: 5` for `05`): it restarted no count. The script needs Node 22.5 or later.
