# The gabor-code method

A way for one person, the lead, to direct AI coding agents, several at once,
on a product that has to last; the lead is an architect, a product owner
or a developer (rule 19). The agents write the code; the lead decides. The method makes sure
that what anyone learns along the way, whether the lead, an agent or a
reviewer, gets a permanent place, that the state of the code is measured rather
than guessed, and that the measurement, not the mood of the day, says when to
stop building and repair.

It was distilled from a first project: a multi-tenant product built over three
months by one developer and several agents at once. What did not work there is
part of the method too ([Lessons](#lessons-from-the-first-project)).

The rules are numbered so that a skill, a review or a commit can cite one:
"METHOD 7". The paths and numbers in them are defaults: a project sets its own
in its configuration ([docs/configuration.md](docs/configuration.md)). How much
of the method a project takes on is its level ([COMMANDS.md](COMMANDS.md),
`/adopt`), and which parts the plugin carries out today is in the
[README](README.md).

---

## The rules

### 1. One slice, one sentence

A commit makes one sentence true, and that sentence is its subject: "An invoice
is sent once, however often the button is pressed", not "Fix double invoice". A
body, when there is one, says why.

- One vertical slice per commit. A diff that holds two is split before anything
  else happens to it.
- A refactoring never shares a commit with a change of behaviour: one has
  acceptance cases, the other has none.
- A wide change (a rename or a new type whose callers span the codebase) cannot
  be one green slice, so it goes as a parallel change (Sato), expand and
  contract: the new form added beside the old, the callers moved over in batches
  that each stay green, and the old form deleted once nothing uses it. A change
  left half done is worse than none, so the contract step goes on the list
  (rule 3) in the commit that expands.
- Trailers record what the commit does to the state the method keeps:
  `Fixes: M05-04` (a known defect repaired), `Refactored: 05` and
  `Documented: 05` (a module's pass completed, which restarts its count),
  `Refs: <key>` (continues planned work: the issue or the plan it belongs to,
  where the project keys them).
- Pushing and deploying are the lead's call.

### 2. Every slice passes the same gate

However small it looked, every change ends the same way, before its commit:

1. **The fast check**: types, lint, layer boundaries, language, the ratchet, a
   scan of the staged changes for secrets, the tests that need nothing external,
   and every test of each module the change touches. Minutes, not a quarter of an hour. The full check runs before a push
   or a deploy.
2. **Reviewers, on two axes.** *Standards*: a table in the project's
   configuration maps paths to reviewer agents, each holding the change to the
   project's rules in its field. *Intent*: one reviewer reads the change against
   its sentence and its plan: does it do all of what they say, and nothing more.
   They run in parallel, read only, and each answers with findings ranked by
   priority, or "nothing found". The reviewers impose the standards, not the
   building agent: it carries the whole task in its context, they carry only the
   diff.
3. **Triage**:
   - **P1** blocks the commit. It is the harm that cannot be taken back:
     another person's data read or written; authentication bypassed or a
     credential opened; data lost, or wrong for good (a record doubled or
     lost, a sum posted wrong, rows deleted); a secret or personal data in a
     log; production unable to start; a security rule of the project broken.
     A P1 in the change is repaired now and
     the reviewer looks at the repair: it is never committed and never listed. A
     P1 a review finds in code already committed goes at the top of the list
     (rule 3).
   - **P2** is a defect to repair; **P3** is worth knowing. Inside the slice and
     small: repaired now. Otherwise: a line on the list (rule 3), in the same
     commit.
   - A finding the building agent thinks is wrong is argued with the lead,
     never dropped in silence. If the lead keeps it, it is an accepted risk.
4. **The commit**, staged by path (rule 12).

The point is that reviewers see each change while it is still one slice,
instead of a review finding thirty things a month later.

### 3. Nothing found is lost: one list

`docs/open-work.md` is the one list of what is left to do, in this order:

- **Known defects.** *Untriaged*: what a review found and nobody has repaired.
  *Accepted risks*: each with the reason and the condition that would reopen it,
  so the change that meets the condition finds it. Its module's refactoring
  reads every one again (rule 6), since a move may make it cheap to close.
- **Refactoring debt**, by module.
- **Features and repairs.**

A finding has an ID of its module (`M05-04`) that never changes. Its line leaves
the list in the commit that repairs it, which carries `Fixes: M05-04`. An
untriaged defect comes before new features in its module: repair it, or accept
it with the lead.

A defect's line is `- **M05-04** · P2 · 05 — <one sentence> ([report](<link>))`,
under `## Known defects`, in `### Untriaged` or `### Accepted risks`. An
accepted risk's line adds `Accepted on <date>: <the reason>. Reopen when <the
condition>.` A refactoring proposal's line, under `## Refactoring debt`, has no
priority. The blueprint reads the list in this shape.

The list holds open work only. What was done is in the commits; a feature's
detail lives in its own spec, linked from its line.

### 4. The code is cut into functional modules

A module is a capability a person, or another system, uses, followed through
every layer it touches (page, route, use case, repository, schema, background
work), not a package or a folder. Every file belongs to exactly one module, by path patterns kept as data
in the project's configuration.

- Module IDs (`05`) are stable, and every review, refactoring, chapter of the
  documentation and finding ID uses them, whichever tool wrote it.
- There is no catch-all module. A file no pattern claims fails the check, so a
  new file is given its module in the commit that adds it.
- A file belongs to one module for counting, however many use it. Where several
  modules own parts of one file, the map names the owner of each part, so a
  refactoring knows what it may move.

### 5. Decay is measured, not felt

For each module the method counts the commits and the changed lines since its
last `Refactored:` trailer. By default, the module is due once 30 commits have
changed it, or once the changed lines add up to its size: patched over once,
whatever the patches were for. A commit that creates or deletes a file counts as
a commit, but that file's lines do not: a new module is not decay, and removing
dead code is the opposite of it. A change of whitespace alone, line endings
included, counts as nothing. Its documentation chapter is counted the same way from
`Documented:`, and comes due sooner, at 20 commits or half the size: a chapter
goes out of date long before the code needs restructuring.

A hook prints, at the start of every session, the modules due, the chapters due
and the untriaged defects by module, so whoever works sees the debt before adding
to it. A task in a module at 150% or more says so before it starts and offers the
module's cycle first.

### 6. The module cycle: review, repair, refactor, document

When a module is due, it goes through four steps, in this order:

1. **Review.** Read the module's map entry, earlier reviews, open lines and the
   decisions it cites; then follow **a success, a refusal, a retry and two at
   once** from every entry point through every layer. Findings get IDs,
   priorities, `file:line` evidence, the trigger and impact, a proposed change and
   the acceptance cases that fail today. A report goes in `docs/reviews/`, dated in
   its name so that it never replaces an earlier one, a line
   per finding on the list. The review repairs nothing.
2. **Repair.** Each defect through the gate, in its own commit, `Fixes:`.
   Moving code around a known bug hides it.
3. **Refactor.** No behaviour changes. The module's tests are the net, and a path
   with no test gets a characterization test before it moves. The plan is made
   through several lenses, which may disagree (rule 16). *New after the first
   project; not proven yet.*
   1. **Target.** The change history picks where to look first and justifies
      the move: the module's hotspots, where frequent change meets complexity,
      and the files that change together. Code smells point within those
      places, but a smell alone does not justify a move: removing smells was
      found to lower how often code changes, not how often it fails. The
      fault history counts too: faults come in bursts, in the same place and
      in the places that change with it, recent ones more than old. So the
      files of the module's recent `Fixes:` commits, accepted risks, partial
      repairs and `// limit:` markers are read first. The studies counted
      faults that were repaired; that a defect left in place marks the same
      kind of place is this method's reading of them.
   2. **Lenses.** The design lenses read the targets in parallel, read only,
      at most `agents.refactor.count` at once (all four when left out), on
      the session's model, and each proposes moves: deep modules and information hiding; small units
      and readability; coupling and economics; and safety, which names the net
      each move needs and the kinds of move that are riskier. The evidence
      behind each lens, and how strong it is, is in
      [the research notes](docs/research/refactoring-lenses.md). Each lens
      is given the module's accepted risks, and says which of its moves would
      leave one cheap to close.
   3. **Synthesis.** A move the lenses agree on goes into the plan, and one
      that makes an accepted risk cheap to close counts for more. Where they
      disagree, a Refactoring Decision Record settles it (rule 16): the moves it
      touches wait for it, the rest go ahead.
   4. **Moves**, one per commit, in this order of value: delete what nothing
      uses (dead code, unused exports, settings nobody reads), the cheapest and
      safest move; one source per piece of knowledge (code that only looks
      alike may mean different things); application work out of the edge
      into use cases; ports where they belong; large files split along
      responsibilities. The last commit carries `Refactored: NN`.
   5. **Reopen.** A move changes no behaviour, so it closes no accepted risk
      itself, but it can leave the repair small: a rule kept in two copies,
      which a repair reached only one of, needs one change once the two share
      one source. Each such risk goes back to the lead, who accepted it:
      it is repaired now, through the gate in a commit of its own with
      `Fixes:`, which turns the expectation its characterization test pinned;
      or it stays, with the new reason. A risk accepted because of a rule or
      a decision, not the cost of the repair, stays as it is.
4. **Document.** The module's chapter of `docs/technical/` is checked part by
   part against the code, in the present tense, for two readers. It opens with
   what the module does for the people who use it: what they can do, the rules
   it holds them to, what it does not do, in words an owner follows (rule 19).
   Then how it is built, for a developer new to it. A script checks that every
   path and link it names exists. A docs-only commit, `Documented: NN`.

Refactoring without a review is moving what is wrong. A review without a list is
forgotten.

Between cycles, refactoring is part of building, in Kent Beck's words: "make the
change easy (warning: this may be hard), then make the easy change". When a
change is hard to make in the code as it is, a structural commit first makes it
easy, and a second one makes the change. The
structural commit changes no behaviour and passes the gate like any other. It
carries no `Refactored:` trailer, since the module has not had its pass.

### 7. Critical paths get stricter rules

`docs/critical-paths.md` names the places where a small mistake would be a P1
(rule 2): another person's data read or written, a credential opened or leaked,
a record doubled or lost, rows deleted for good, production not starting. Each
entry has its files, its net (the tests that guard it) and its reviewers.

A change to one of them:

1. is announced to the lead before the edit (a hook names the point when one
   of its files is edited);
2. reads the entry and runs its net first, since a net already red proves nothing
   afterwards;
3. is the smallest change that works, alone in its commit;
4. brings a test for what it could break: the cross-account read, the second
   concurrent request, the retry, the row that must survive;
5. is seen by the entry's reviewers whatever the paths table says, and their P2
   findings are repaired like a P1;
6. passes the full check before the commit.

Before a release, the points changed since the commit production runs are listed
and each diff is read once more as a whole. A script checks that every path in
the register exists, so a rename brings its entry along.

### 8. Debt is a ratchet

Some rules are broken today in known places, and nothing else would stop them
being broken in more. Each becomes a count: transactions opened in the HTTP layer,
untyped errors in the core, raw SQL outside the data package, each file over the
size limit at its current size. The counts live in a baseline file.

- A count above its baseline fails the check.
- A count below it is written back in the same commit, so the gain is kept.
- Raising a baseline is done by hand, with the reason in the commit body, and the
  architecture reviewer looks.

### 9. Every incident becomes a guard

When an agent does damage, the lesson climbs a ladder until it can no longer be
forgotten:

1. a **memory** note (the lead's, across projects);
2. a **rule** in the project's `CLAUDE.md`;
3. a **hook or check** that refuses it.

A mechanical mistake (a banned command, an import across a boundary, a file in
the wrong place) gets a deterministic check or hook, never only a rule. A
judgement call goes to the reviewer who checks it (rule 2), not to `CLAUDE.md`,
which every agent reads on every turn. The same holds for what only slowed an
agent down: a file it could not find gets a pointer, a fact it could not reach
gets access, a mistake a check could have caught gets the check.

Take the highest rung that can enforce it. A refusal says what happened, when,
and what to do instead: "Refused: `git add -A`. Stage files by path: other tools
leave files in the working tree, and on <date> `git add -A` swept one of them
into a pushed commit." An agent that knows why finds the legitimate way round; one
that only hears "no" finds another way to do the same harm.

### 10. Decisions carry their reversal cost

An Architecture Decision Record is written when a decision is expensive to
reverse, when a competent engineer would reasonably choose differently, or when
an earlier decision is reversed. Not for a name, not for a library with no real
alternative. A proposal the lead rejects for a lasting reason is recorded
too, so the next review does not propose it again.

- Its decisions are numbered, so a later record can amend one ("ADR-0027
  decision 14").
- It is *Proposed* until the lead decides, *Accepted* once agreed, not once
  built. One the lead's role leaves to the agents (rule 19) is accepted by
  them, and the lead is told what it means for the product.
- An accepted record is never rewritten: a new one supersedes it, or amends it,
  and the amended one gets a dated addendum pointing there.
- **Reversal cost** is not optional: what would have to change to undo it, and
  roughly what that costs. A decision whose reversal cost cannot be written is not
  understood well enough to record.

### 11. The conversation in your language; every file in English

The language the agents speak with the lead is a setting. Everything written
to the repository is English: code, identifiers, comments, documentation, commit
messages, decision records, test names, log and error messages.

- The only other language in the repository is in user-facing translation
  values, fixtures that deliberately model local data, and archives quoted
  verbatim.
- No mixed identifiers: `customerId`, not a half-translated one.
- A check reads the tracked source files; an inline marker with a reason lets real
  data through.
- English is the method's default, not a law over the project: a project whose
  own rules ask for another language keeps them (`/adopt` shows the difference,
  and `fileLanguage` in the configuration records it), and the check is off
  there. The headings and labels the scripts read in the state documents stay
  English.

The repository outlives the conversation, and its next reader may not share the
lead's language.

### 12. Agents share the tree carefully

Several agents and tools write into one working tree at once.

- Stage by path. `git add -A`, `git add .` and `git commit -a` are refused by a
  hook. A commit message goes through a file, so its words are not read as a
  command.
- A session commits only the files it changed.
- Two agents writing code at once each work in a worktree of their own, with its
  own dependency install and its own copy of whatever its tests write (a test
  database, a cache). A worktree never borrows the main checkout's dependencies
  through a link.

### 13. The measurement must be able to stop work

*New after the first project; not proven yet.*

Measuring decay is worth little if it never stops anything (see the lessons
below). So a check at the commit itself enforces the order rules 3 and 5
describe; it is mechanical, so it is a check and not a request (rule 9). A commit
that touches a module with an untriaged P1, or a module above the hard limit
(200% due by default), is refused unless it carries `Fixes:`, `Refactored:`,
`Documented:` or `Deferred: <reason>`. The lead can always go on; the
method makes the choice visible in the history.

### 14. The smallest complete change

Outside the interface (rule 15), code is a liability before it is an asset:
every line is read, tested, reviewed and carried by each later change. The
method keeps the solution small and the change whole. The principle comes from
Extreme Programming: build what is needed now, not what might be needed later
(YAGNI). As Fowler notes, it does not apply to work that makes the code easier
to change, which is why rule 6 allows a structural commit before a change.

- **Challenge the request before building it.** Each part of a request has to
  earn its place against the need behind it. A part that does not is named to
  the lead, with what leaving it out would cost. This is done once, in
  `/plan` or when a task starts; an agreed slice is built as agreed. What
  protects people and data (the last item below) is never challenged.
- **Know the reach before the first edit.** A change's scope is everything it
  must touch to be complete (callers, tests, fixtures, configuration, public
  exports) and everything it could break for users: data lost or exposed, a
  caller that stops working. Features nobody requested are outside it.
- **Prefer what already exists.** Before new code: on a closer look the need may
  vanish; the codebase may already meet it, and its answer is used the way its
  neighbours use it; the language or the platform may provide it; a library the
  project already has may. A new dependency comes in only when it saves far more
  than it costs. Whatever must still be written is written in the plainest form a
  reader follows on first reading.
- **Nothing speculative.** No layer, wrapper, switch, setting or extension point
  for a need that has not arrived (rule 16 says when a port is a present need).
  Removing code is progress. The codebase's layers and conventions are followed,
  not reinvented.
- **Fix causes, not symptoms.** Before a function changes to repair a bug, all
  its callers are found; the repair goes where the cause is, once, so every
  caller is fixed together (rule 18).
- **Moved code takes its guards along**: validation, error handling and
  `// limit:` markers travel with the code they belong to.
- **Logic that can be wrong gets a test**: a branch, a loop, a parser, anything
  about money or permissions (rule 17).
- **A known limit is written beside the code**:
  `// limit: <what it does not handle>; revisit when <condition>`. These markers
  are accepted risks: a module's review collects them and lists those whose
  condition has arrived. Markers of the same kind that another tool left, such
  as `shortcut:` comments, are collected with them.
- **Never traded for size**: validation at a trust boundary, error handling that
  prevents data loss, security, accessibility, and anything the lead asked
  for.

### 15. The interface is designed, not minimised

Rule 14 does not hold for what a person sees and touches: the pages, components
and styles the project configures as its interface. The data fetching and the
logic behind them stay under rule 14. The interface is held to a design standard
instead, with front-end skills of its own: the official `frontend-design` skill
for a direction, and the project's own skill for its design system.

- **A direction before code.** The project's design system (tokens, type,
  spacing, components) where there is one; for a new product, a direction chosen
  on purpose, not the templated default. Where the platform draws the interface
  (an ERP's pages, a native dialog), the platform's own guidelines are the
  design system.
- **The house components first.** Reuse still holds: a component of the design
  system beats a native widget and a one-off. What is not held back is the
  finish.
- **Every state is designed**: loading, empty, error, partial, long content, a
  narrow screen, light and dark, keyboard and screen reader, and motion that
  respects reduced motion.
- **Seen, not assumed.** A slice of the interface passes the gate only after it
  was looked at: screenshots at a narrow and a wide width, in each theme the
  product has, with seeded accounts rather than real data. Tests prove the
  behaviour; only looking proves the design.
- The shared building blocks (styles, tokens, components) are a module of their
  own (rule 4), so their decay is counted like any other.

### 16. Contradictions are settled once: Refactoring Decision Records

*New after the first project; not proven yet.*

The lenses of rule 6 disagree by design: a deep module or small functions; one
source per piece of knowledge, or a duplication cheaper than the wrong
abstraction; no code for later (rule 14), or a port for a replacement that may
come. A port earns its place when something already varies behind it: a second
implementation, or a test that must replace the real one today, as Cockburn
argues for ports and adapters; and his ports are few, at the application's
edge. The agent does not choose quietly, and the next refactoring does not
choose again.

- An **RDR** is written when the lenses disagree on a move and the same choice
  will come up again. A one-off local choice goes in the commit body instead.
- It states the conflict (what each lens proposes, at `file:line`), the evidence
  on each side and how strong it is, the decision, its **scope** (this module or
  the whole project), and **what would reopen it**. A refactoring is cheap to
  undo, so what would reopen it takes the place of an ADR's reversal cost.
- Where the evidence is clear, it decides, and the RDR records it. Where the
  lenses are schools of thought, the RDR is a choice for this codebase, and says
  so.
- It is *Proposed* until the lead accepts it, or, where their role leaves
  it to the agents (rule 19), until the agents do and tell them in a sentence.
  The moves it touches wait; the rest of the refactoring does not.
- Every refactoring reads the RDRs in scope before its lenses run, and a
  proposal an RDR has settled is not raised again. The project-wide RDRs
  together are the project's house style.
- A resolution that changes layers, ports between packages, module boundaries or
  the direction of dependencies is architecture: an ADR (rule 10). A design
  trade-off inside a module, or a point of house style, is an RDR.
- RDRs live in `docs/rdr/`, numbered, with an index, and are never rewritten:
  like ADRs, they are superseded or amended.

### 17. Tests prove behaviour through the interface

Every refactoring and every agent leans on the tests (rule 6), so a test must
survive a change of structure and catch a change of behaviour.

- **Through the public interface.** A test drives what it tests the way its
  callers do, and is named for the behaviour it pins down: "an expired coupon
  is refused at checkout". A change's plan says at which interfaces it will be
  tested.
- **The front door first.** A test that replaces internal collaborators or calls
  private parts fails when only the structure changed: Meszaros's fragile test,
  caused by overspecified software. It is moved to the interface. The stored
  state is checked directly only where it is the behaviour itself (what is
  persisted, who may read a row), and then through one shared helper.
- **An independent expectation.** An expected value is never pasted from what the
  code computes, or the test agrees with every bug (Beck). It is worked out from
  the requirement: by hand, or from an example in the specification. The one
  exception is a characterization test before a refactoring (rule 6), which
  records what the code does today on purpose, and says so.
- **Failing first.** Each piece of behaviour starts as a failing test, and only
  then is the code written that makes it pass, one behaviour at a time, as in
  Beck's test-driven development.

### 18. A bug is diagnosed by experiment

Debugging follows the scientific method, as Zeller describes it: observe the
failure, form a hypothesis, predict, experiment, conclude, and keep a logbook.
A first look of a few minutes is allowed; he suggests ten. Once it has not found
the cause, these steps are followed, and they match Agans's rules ("make it
fail", "change one thing at a time") and The Pragmatic Programmer's failing test
before fixing code.

1. **Reproduce it first.** Before any theory, a command that makes the reported
   failure happen on demand, quickly and every time: a failing test, a script
   against the running app, a captured request replayed. An intermittent
   failure is made more frequent until it can be studied. If no reproduction
   can be built, the agent stops, says what it tried, and asks for what is
   missing (access, a log, a captured request) instead of guessing.
2. **Make it small.** The reproduction must show the failure the lead
   reported, not a different one nearby. It is then reduced, input and steps
   alike, until removing anything more makes the failure disappear, the way
   delta debugging does (Zeller and Hildebrandt).
3. **Several hypotheses, each with a prediction.** Three to five candidate
   causes, drawn from the report, the code and the runs, most likely first, each
   with what an experiment should show if it is true. The lead sees the list
   before the experiments: they may know which to rule out.
4. **One change per experiment**, and its outcome noted. Diagnostic output added
   for the hunt carries a single marker, so it all leaves in one pass.
5. **Lock it in.** A test reproduces the failure where it actually happens,
   fails before the fix and passes after (rule 17). If the code offers no place
   to test it there, that is a defect in itself, and it goes on the list
   (rule 3).
6. **Record the cause.** The commit names the hypothesis that held, and the
   cause is repaired at its source (rule 14).

### 19. The conversation fits the person's role; the record stays whole

*New after the first project; not proven yet.*

The method is for those who steer the work while the agents write the code.
They know the trade's language, and most decide on the design, the product and
the process rather than on lines of code; they must still know, at every moment,
what the product does, what changed and what is at risk. So the person working
with the agents picks one of three roles when the method is adopted (`role`;
COMMANDS.md, `/adopt`). The role sets how much of the design reaches the
conversation, and which technical decisions come to them; the code-level
choices are the agents', except at the developer's role. The rules call this
person the lead, in any role.

| Role | The conversation is about | The technical decisions that come to them |
| --- | --- | --- |
| **Architect**, a solution designer or architect | Modules and their boundaries, interfaces and contracts, data and who owns it, dependencies, the trade-offs between designs. Code only as a pointer to where something is. | ADRs, and RDRs that reach beyond one module. |
| **Owner**, a product owner or manager | What a person using the product can do and sees, the flows across modules, risks in terms of people, data, money and time, and what work costs. | Only those that change what the product does or what it costs to run, or that would be expensive to undo, each told as its effect on the product. |
| **Developer**, a programmer who reads and works on the code too | The change itself: each file and function touched, what it did before and does now, why this way, the signatures, types and data that changed, the callers affected, the tests and the cases they cover, with `file:line` links and short excerpts where they say it faster. | The architect's, and the code-level choices with a real alternative: a new dependency, a pattern the codebase does not use yet, a changed public signature, a schema change. |

- **Every role decides what is built** and in what order, accepts or refuses
  each risk, and decides what a release holds (Roles).
- **What is not theirs, the agents decide** within the project's rules and the
  method's, and record as the rules say: an ADR, an RDR, a commit body. The
  person is told in one sentence, at their depth, what was decided and what it
  means for them. The record holds the rest, and one question brings it.
- **The reversal cost sorts what the table leaves open** (rule 10): a decision
  that is cheap to undo is the agents'; one whose undoing would cost the
  product time, money or data goes to the person, in any role.
- **What the role never changes:**
  - every file is written in full, for its next reader, who may be a developer:
    reviews with `file:line` evidence, commits, decision records, the
    technical chapters;
  - the gate, the reviewers, the rules of the critical paths and the stop run
    the same (rules 2, 7 and 13): safety does not depend on who is listening;
  - a P1, a risk to accept and a decision that is theirs are always told,
    in their terms, never left out;
  - every finding carries its effect in plain words: who is affected, and what
    they would see or lose (rule 6). That is what an owner hears first.
- **What the product does is written down for the owner too**: each module's
  chapter opens with it in plain words (rule 6, Document), and the map names
  each module by what a person can do with it. The owner knows the product
  from these, not only from the conversation.
- **Every agent knows the role.** It is written where every agent reads it,
  the project's `CLAUDE.md`, not only in the configuration, so a skill that is
  not the method's, a domain skill or another plugin's, speaks at the same
  depth. At level 1 nothing is written, and only the method's own skills know
  it.
- **The role sets the default depth, not a ceiling.** A question about the code
  gets a full answer, and the role can be changed in the configuration at any
  time.

The method's rigour is in the record and the gate. The role decides only how
much of it each conversation carries.

---

## Where knowledge lives

Each fact lives in one place; the others link to it.

| Layer | Holds | Example |
| --- | --- | --- |
| `CLAUDE.md` | The project's rules: stack, layout, architecture rules, security baseline, working agreements. Short, numbered, citable. | "Rule 4: no vendor type crosses a package boundary" |
| Skills | Procedures: how a kind of work is done, step by step. | `finish-slice`, `review-module` |
| Reviewer agents | What a specialist checks, and how it ranks findings. | `security-reviewer` |
| Hooks and checks | What must not depend on anyone remembering. | the command guard, the ratchet |
| State documents | Where the code stands: the list, the map, the register, decisions, reviews, the technical chapters. | `docs/open-work.md` |
| Memory | The lead's preferences and lessons across projects. | "Run the full check before every push" |

A `GLOSSARY.md` holds the domain's terms, one meaning each within its context
and no implementation detail; code, plans, tests and reviews use its words,
Evans's ubiquitous language. When a term changes, the code is renamed to match.

What every agent reads on every turn (`CLAUDE.md`, the descriptions of skills)
costs attention each time, so it holds rules and pointers, and the detail sits
behind a pointer. A step in a skill ends on a criterion an agent can check:
"every caller found", not "understand the callers".

A rule repeated in a skill drifts from its source. A skill cites the rule
("CLAUDE.md rule 4", "METHOD 7") and adds only the procedure.

The **blueprint** is a view of all of this, not a place: one HTML page, dated
and stamped with its commit, that shows the modules and which of them change
together, how far each is due, where change concentrates in it, and its
findings, accepted risks, critical points, review and chapter, each linked to
its file. A script draws it from the configuration, the state documents and the
history, so it cannot drift from them and is never edited. It is kept outside
the repository, one page per drawing: an earlier one shows how the code stood
on its date.

## Roles

- **The lead**, the person working with the agents in one of three roles
  (rule 19), decides what is built, accepts risks and the decisions their role
  brings them (ADRs, RDRs), and pushes and deploys.
- **The building agent** takes one slice from the request to the commit, through
  the gate, and tells the lead what it did, what the reviewers found, what
  went on the list, and what it skipped or did not check.
- **Reviewer agents** read and report; they edit nothing. Generic ones
  (architecture, security, tests, data) come with the method; a project adds
  domain ones (a payment gateway, a mapping service), and where a project's own
  agent covers a part, it reviews that part instead of the generic one.
- **Outside reviewers** (another tool, a human) use the same module IDs and
  finding IDs, and their reports are read, cited and put on the same list.

## The rhythm

- **Session start**: the health hook prints what is due and what is untriaged.
- **A task**: anything larger than one slice is planned with `/plan` first. If
  its module is at 150% or has untriaged defects, say so and offer the cycle
  first (rule 5). Otherwise build the slice, layer by layer, the code
  under rule 14 and the interface under rule 15, and finish it through the gate
  (rule 2).
- **A module due**: the cycle (rule 6), most due first: `/audit` for its review,
  `/refactor` for its refactoring.
- **A decision with real alternatives**: an ADR before the code (rule 10).
- **Lenses that disagree in a refactoring**: an RDR, or the one already in scope
  (rule 16).
- **Before a release**: the full check; the critical paths changed since
  production, read once more; the list told to the lead (rule 7).
- **A bug**: reproduce it first (rule 18).
- **After an incident, or a session where the agent was slow to find, reach or
  check something**: climb the ladder (rule 9) in the same session.

## Commands

Four workflows are started by the lead, never by an agent on its own:
`/adopt`, `/plan`, `/audit` and `/refactor`. Each binds the rules above to the
agent's built-in capabilities; their steps are in [COMMANDS.md](COMMANDS.md).

## What a project configures

The method is the same everywhere. What differs per project is data:

- the level adopted (`/adopt`);
- the spoken language, the language of the files (rule 11), and the role of the person working with the agents
  (rule 19);
- the fast and the full check commands;
- the modules: ID, name, path patterns, and the files excluded from counting
  (applied migrations, generated files, legal texts);
- the reviewers table: path patterns to reviewer agents;
- the interface: its path patterns (rule 15), where the design system is, and
  how to start the app and take screenshots with seeded accounts;
- the ratchet: each count's pattern and paths, and the size limit;
- the guarded commands, each with its story;
- the thresholds: commits and size share that make a module or a chapter due,
  the warning and the hard limit;
- the critical paths register itself.

## Starting

- **Any project starts with `/adopt`.** In a new one there is nothing to keep,
  so it creates: the `CLAUDE.md` skeleton, the configuration, the documents,
  and at level 3 the hooks, after asking for the spoken language and the check
  commands. The rules hold from then on. The first modules are cut when there is
  code to cut, by `/adopt` again; until then their list is empty.
- **An existing project** at level 2: map first (cut the modules, place every
  file), then the ratchet at today's counts, an empty list, and a register with
  the few points that are obviously expensive. Then review the riskiest module
  first.
- **Trying it first**: level 1, with the plugin loaded for one session.

## Open questions

What the first project could not settle, and the next ones should:

- **Does new code count as decay?** The lines of a new file do not count (rule 5),
  but new lines in an existing file count like any other, so a module that grows
  by a clean new feature inside its files still comes due as fast as one patched
  over. Whether those lines need a lower weight is open. So is a formatter that
  moves code across lines: only a change of whitespace within them is left out.
- **Are the thresholds right elsewhere?** 30 commits, or changed lines equal to
  the module's size, were set on one project.
- **What do the lenses cost?** A refactoring through four or five lens agents
  (rule 6) costs more than one agent's plan; whether the plan is worth it is not
  measured yet.
- **Do accepted risks mark where faults come?** The fault-history studies
  counted repaired faults. Whether a defect left in place predicts more around
  it, and whether reading the risks again in a refactoring closes any, is to be
  seen in the `Fixes:` trailers that follow.
- **Does rule 13 help, or only slow?** A lead who defers refactoring on
  purpose writes `Deferred:` on every feature commit in a module that is due.
  Whether that record is useful or only friction is open.
- **Teams.** The method assumes one lead and commits on one branch. Pull
  requests, branch protection and several people deciding are not worked out:
  the gate would run per pull request, each line of the list would need an
  owner, and the role (rule 19) would be each person's, not the project's.

---

## Lessons from the first project

### What did not work

1. **Catch-all modules.** Two modules took whatever no other module claimed.
   They grew far larger than the rest and had to be cut up, and even the pieces
   counted several times their real change and had to be exempted from the
   warnings. Rule 4 now has no catch-all.
2. **Module patterns written as code.** The patterns lived in a script, so every
   change to the map was a code change, and files sat in the wrong module until
   a pass found them. They are data now (rule 4).
3. **The measurement informed but did not stop.** At the end, dozens of defects
   were untriaged and most modules were due. The rule said defects come first;
   nothing made it so. Hence rule 13.
4. **State documents without a size limit.** The list grew to thousands of
   lines and the critical paths register to hundreds, because done work and
   feature detail stayed in them. Rule 3 now keeps the list to open work only.
5. **One restraint for all code.** Front-end work needed skills of its own, and
   the restraint that keeps the rest of the code small does not suit the
   interface. Rules 14 and 15 now keep the two apart.

### What earned its place

- The gate with reviewers chosen by paths and run in parallel: each change was
  reviewed while it was still one slice, at the cost of minutes.
- Trailers that restart a count: the history itself is the method's state, with
  no second record to drift.
- Guards that tell their story: a refusal teaches the rule as well as enforcing
  it.
- The reversal cost: nearly every decision record says what undoing it would
  take, so changing course started from a known price.
- Following a success, a refusal, a retry and two at once: it sends the review
  down the paths tests most often skip.
- Shared module IDs across tools: an outside reviewer's findings landed on the
  same list without translation.
- Seeded accounts for screenshots: the interface could be looked at in any state
  without real data.

---

## Sources

The works the rules cite, by rule. Full references, what each source actually
shows, how strong the evidence is and what could not be verified are in
[the refactoring lenses](docs/research/refactoring-lenses.md) and
[the practice sources](docs/research/practice-sources.md). Cite from there, not
from memory.

- **Rule 1**: Sato, D. (2014). *Parallel Change*. martinfowler.com.
- **Rule 6**: Beck, K. (2012), "make the change easy (warning: this may be
  hard), then make the easy change". The lenses: Nagappan & Ball (ICSE 2005);
  Graves et al. (IEEE TSE 2000); Tornhill, *Your Code as a Crime Scene* (2015;
  2nd ed. 2024); Fowler, *Refactoring* (1999; 2nd ed. 2018); Khomh et al. (EMSE
  2012); Palomba et al. (EMSE 2018); Sjøberg et al. (IEEE TSE 2013); Parnas
  (CACM 1972); Ousterhout, *A Philosophy of Software Design* (2018; 2nd ed.
  2021); Martin, *Clean Code* (2008; 2nd ed. 2025); Muñoz Barón et al. (ESEM
  2020); Beck, *Tidy First?* (2023); Feathers, *Working Effectively with Legacy
  Code* (2004); Ellnestam & Brolund, *The Mikado Method* (2014); Bavota et al.
  (SCAM 2012); Kim, Zimmermann & Nagappan (IEEE TSE 2014). The fault history:
  Kim, Zimmermann, Whitehead & Zeller (ICSE 2007); Ostrand, Weyuker & Bell
  (IEEE TSE 2005).
- **Rule 14**: Jeffries, R. (1998). *You're NOT gonna need it!*; Fowler, M.
  (2015). *Yagni*.
- **Rule 16**: Cockburn, A. (2005). *Hexagonal Architecture*; Metz, S. (2016).
  *The Wrong Abstraction*; Thomas & Hunt, *The Pragmatic Programmer* (20th
  anniversary ed., 2019), on DRY; Ousterhout & Martin (2024–2025), *A Philosophy
  of Software Design vs Clean Code*.
- **Rule 17**: Meszaros, G. (2007). *xUnit Test Patterns*; Beck, K. (2002).
  *Test-Driven Development: By Example*; Beck, K. (2023). *Canon TDD*; Feathers
  (2004), on characterization tests.
- **Rule 18**: Zeller, A. (2005; 2nd ed. 2009). *Why Programs Fail*; Zeller, A.
  & Hildebrandt, R. (2002). Simplifying and Isolating Failure-Inducing Input.
  IEEE TSE 28(2); Agans, D. J. (2002). *Debugging: The 9 Indispensable Rules*;
  Hunt & Thomas, *The Pragmatic Programmer* (1999; 2019).
- **`/plan`** ([COMMANDS.md](COMMANDS.md)): Ousterhout (2018), "Design it
  Twice"; Hunt & Thomas (1999), tracer bullets.
- **The glossary**: Evans, E. (2003). *Domain-Driven Design*.
