# The commands of the gabor-code method

The workflows the lead starts. Rule numbers ("rule 5") are the rules of
[METHOD.md](METHOD.md).

Four workflows are started by the lead, never by an agent on its own:
they are the expensive ones, or the ones where the lead's choice comes
first. Each binds the agent's built-in capabilities (plan mode, the planning and
exploring agents, the built-in code and security reviews) to the rules. Where an
optional skill is installed, such as one for questioning a plan, for the domain's
terms or for front-end design, it is used; without it, the built-in ones do the
work.

Each speaks to the person at the depth their role sets, and brings them only
the decisions it gives them (rule 19). What it writes is whole whatever the
role.

## /adopt

The method brought into a project, new or existing, without losing anything
the project already has. The project's own rules win: where they differ from
the method's defaults, the difference is shown, not overwritten.

1. **The role first** (rule 19): architect, owner or developer, each told in a
   sentence, so that everything after it is told at the depth chosen. It goes
   into the configuration with the rest, and into a line of the project's
   `CLAUDE.md`, which every skill reads, the project's own and other plugins'
   too.
2. **Inventory, read only.** What the project already has: its `CLAUDE.md`, its
   Claude settings (hooks, permissions), its own skills and agents, its git hooks
   and the tool that manages them, its CI, and the documents the method would
   keep (decisions, a list of open work, a map of the code, a register of risky
   places).
3. **A plan, as a report.** For each part of the method, one of: *keep* (the
   project has it, and the configuration points at it); *link* (the project has
   it in another form, such as an issue tracker, and nothing is migrated unless
   asked); *create* (it is missing); *conflict* (a skill of the same name or job,
   a hook that would run twice, a rule that differs). Each with the level it
   belongs to.
4. **The lead decides**, item by item, and picks the level.
5. **Applied only once approved.** An existing file is never overwritten: new
   files are created, and existing ones are merged with the diff shown first.
   Settings are merged key by key, so existing hooks and permissions stay. An
   existing git hook manager is extended, never replaced. No permission is
   granted. Files are staged by path, one commit per level, so one revert undoes
   a level.
6. **Verified.** The health report and the checks run, and the result is told to
   the lead.

In a new project, with no code yet, it creates the configuration with an empty
list of modules, the documents and the section in `CLAUDE.md`, so the rules hold
from the first commits; where there is no git repository, it offers to make one.
Run again once there is code, it cuts the modules.

Run again in a project that has the method, it updates: the configuration, the
state documents and the section in `CLAUDE.md` are compared with the installed
version, the differences shown, and only those the lead approves applied, in one
commit. A value the project set is never replaced by a default.

A project's own skill that does the job of one of the method's is removed only
once the method's skill and the project's configuration cover it, each removal
in a commit of its own.

The method comes in by levels, each approved on its own:

| Level | What changes in the project | What it gives |
| --- | --- | --- |
| 0, installed | Nothing. The plugin's hooks do nothing in a project without the method's configuration. | The commands are available. |
| 1, trial | Nothing in the repository. `/plan` and `/audit` only read, and the audit's report is written outside the repository. | A look at what the method would find. |
| 2, record | The documents: the configuration, the map, the list, the register, the RDRs. Every session starts with the rules; nothing is enforced. | `/audit` and `/refactor` record in the project. |
| 3, enforce | The hooks, the command guard, the ratchet, the pre-commit hook, the gate. | The whole method. |

By rule of METHOD.md:

- **Level 2** brings the documents the rules keep: the list (rule 3), the map
  and its counts (rules 4 and 5), the module cycle's reviews and chapters
  (rule 6), the critical paths register (rule 7), and the decision records
  (rules 10 and 16). The commands' own commits carry their trailers (rule 1).
- **Level 3** brings what enforces them: the gate (rule 2), the health report
  at the start of a session (rule 5), the notice on a critical path (rule 7),
  the ratchet (rule 8), the guards (rules 9 and 12), the language check
  (rule 11) and the stop (rule 13).
- **Rules 14, 15, 17, 18 and 19** are how the agent works whenever the plugin's
  skills do the work, at any level.

The habits level 3 enforces (staging by path, English in every file unless the
project's own rules say otherwise, a sentence as the commit subject) can break a
team's workflow, so they come in only with the project's agreement. A trial needs no installation either: the plugin can be
loaded for a single session (`claude --plugin-dir <its folder>`).

## /plan

A change planned before any code, read only, ending in a plan the lead
approves.

1. **Where it lands**: the modules it touches, by the map, and their state: how
   far due, their untriaged defects, any P1. A module at 150% or more, or with a
   P1, is named first and its cycle offered (rules 5 and 13).
2. **The critical paths** it touches, announced (rule 7).
3. **The decisions** it needs: an ADR drafted as *Proposed* where there are real
   alternatives (rule 10); the RDRs in scope read (rule 16).
4. **What is unclear**, settled before any slice is cut:
   - the request questioned (rule 14): what the need does not justify, named
     with what would be left out;
   - the open decisions, asked in batches: a batch holds only decisions that no
     other open decision still depends on, numbered, each with the agent's
     recommendation, so the lead can accept or override each in a word.
     What the code or the tools can answer, the agent finds out itself; only
     choices go to the lead. The questions stop when every assumption the
     plan relies on has been confirmed;
   - the domain's terms checked against the glossary: a term used two ways is
     named, and the glossary updated once it is settled;
   - where how it should behave or look is the question, a throwaway prototype
     answers it (for an interface, a few clearly different versions side by
     side); where the shape of a new interface is the question, Ousterhout's
     "design it twice": radically different alternatives sketched, which agents
     can do in parallel, and compared on their pros and cons before one is
     chosen;
   - an idea too large or too uncertain for one plan starts as a list of the
     decisions it needs, each settled in a session of its own, before any slice
     is cut.
5. **The slices**, each one sentence (rule 1), small enough for one session, and
   each a thin path through every layer it needs, Hunt and Thomas's tracer
   bullets, not one layer at a time; each with the slices it waits for, its files, the
   interfaces it is tested at (rule 17), its reviewers from the table, and rule 14 or
   rule 15; an interface slice with its design direction. A structural slice
   that makes the change easy comes first (rule 6), and a wide change goes as
   expand and contract (rule 1). What is out of scope is said.
6. **Once approved**, the slices go on the list (rule 3), and the first one
   starts. At level 1 the plan stays in the conversation, and nothing is written
   into the project.

At the owner's role, the plan is put to the person as what changes for the
people using the product, its risks, what it costs, and the decisions that are
theirs; the slices are kept for the agents. At the architect's, as the modules,
boundaries and contracts it changes. At the developer's, as those and the slices
themselves, with the files and functions each one changes and its tests.

## /audit

The whole project, or the modules the lead picks, reviewed and recorded.

1. **The map first.** Without one, or with files no module claims, the project
   is mapped: modules proposed (capabilities followed through their layers, no
   catch-all), approved by the lead, and only then written into the
   configuration and the map (rule 4); at level 1, into the report only.
2. **The choice**: the modules, each with how far due, its latest review and its
   untriaged defects, and the whole project.
3. **The reviews**: each module picked goes through rule 6 step 1, up to four at
   once. The whole project adds a pass across the modules: the layers and the
   direction of dependencies, security, the dependencies and their advisories,
   and a proposal for the critical paths register (rule 7).
4. **The record**: the reports, the findings with their IDs on the list, the
   map's latest-review cells; one commit, and no repairs. At level 1 it is one
   report outside the repository, and nothing is committed. Last, the blueprint
   is drawn, so it shows what was just found.

## /refactor

One module's refactoring through its lenses (rule 6 step 3, rule 16): the module
the lead names, or the most due. Its untriaged defects and a missing review
come first (rule 6). Then the target from the change and fault history, the
lenses in parallel with the module's accepted risks, the synthesis, an RDR for
each conflict not settled yet, and one move per commit, the last with
`Refactored: NN`. Last, each accepted risk the moves made cheap to close goes
back to the lead: repaired with `Fixes:`, or kept with the new reason. It
needs level 2 at least: its RDRs and the lines it puts on the list need a home
in the project.

Everything else (finishing a slice, a module's review and its documentation, an
ADR or an RDR, a slice of the interface, the blueprint) is a skill the agent uses
when the work calls for it.
