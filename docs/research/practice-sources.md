# The sources behind the practice rules

Research date: 2026-11-30.

## Purpose

Several rules of `METHOD.md` describe how the daily work is done: how a bug is
diagnosed (rule 18), how a test is written (rule 17), how a wide change is made
(rule 1), how a change is planned (`/plan`), when code for later is refused
(rules 14 and 16), and how the domain's words are kept (`GLOSSARY.md`). This file
is the evidence behind those rules: the primary source each one rests on, what
that source actually says, and how strong it is. Read it before citing a source in
a rule, a skill, a review or a decision record, and cite only what is marked
verified here. Every claim was checked against a primary source (the publisher's
page, the author's own page, slides, paper or post, the original tweet); where
only a table of contents, a sample, the author's slides or an unofficial copy
could be read, the entry says so, and what could not be checked is marked
**unverified**.

Evidence levels used below:

- **empirical**: a study with data, a stated method and stated limits;
- **partly empirical**: a practitioner's method backed by the author's own data or
  by data that was not peer reviewed;
- **practitioner method**: a practice argued from experience and examples, without
  data on whether it works better than the alternatives.

## Summary

| Source | The rule it supports | Evidence level | Citation status |
| --- | --- | --- | --- |
| 1. Zeller, *Why Programs Fail* (2005; 2nd ed. 2009) | Rule 18: reproduce first, the scientific method, a written record | Practitioner method (a textbook built on research tools) | Correct; the author's term is "logbook". Book text not read |
| 2. Zeller & Hildebrandt, IEEE TSE 2002 (delta debugging) | Rule 18 step 2: reduce the reproduction | Empirical (an algorithm, its proofs and case studies) | Correct (pages 183–200 added) |
| 3. Sato, "ParallelChange", bliki, 2014 | Rule 1: a wide change as expand and contract; `/plan` step 5 | Practitioner method | Correct |
| 4. Meszaros, *xUnit Test Patterns* (2007) | Rule 17: blind to the internals; an independent expectation | Practitioner method | **Corrected**: Behavior Sensitivity, Back Door Manipulation and Production Logic in Test do not mean what the brief assumed |
| 5. Beck, *Test-Driven Development: By Example* (2002/2003); "Canon TDD" (2023) | Rule 17: failing first, one test at a time | Practitioner method | Correct (both years are right: published 2002, © 2003) |
| 6. Beck, tweet of 25 September 2012 | Rule 6: make the change easy, then make the easy change | Practitioner method | Correct date; **corrected** wording (the warning is part of it) |
| 7. Ousterhout, *A Philosophy of Software Design*, "Design it Twice" | `/plan` step 4: an interface designed more than once | Practitioner method | Correct for the claim (chapter 11 of the 1st ed.); the parallel-agents form is **not** Ousterhout's; 2nd-ed. chapter number unverified |
| 8. Feathers, *Working Effectively with Legacy Code* (2004) | Rule 6 step 3: characterization tests; the word "seam" | Practitioner method | Seam: correct. Characterization test: concept verified in the author's own writing, the book's wording still **unverified** |
| 9. Hunt & Thomas, *The Pragmatic Programmer* (1999; 2019) | Rule 1 and `/plan` step 5: thin end-to-end slices; rule 18 steps 1 and 5 | Practitioner method | Correct (section 10 in 1999, Topic 12 in 2019) |
| 10. YAGNI: Jeffries 1998; Fowler 2015; Beck, *XP Explained* (1999) | Rules 14 and 16: nothing speculative; structural work is not speculative | Practitioner method | **Corrected**: the phrase is not shown to be in *XP Explained*; Fowler gives its origin as a conversation on the C3 project |
| 11. Agans, *Debugging* (2002) | Rule 18 steps 1, 3, 4, 5 | Practitioner method | Correct (rule names verified; chapters 1–2 only) |
| 12. Evans, *Domain-Driven Design* (2003/2004) | `GLOSSARY.md`: one meaning per term, used everywhere | Practitioner method | Correct (book text not read; the author's 2015 *DDD Reference* read) |
| 13. Cockburn, "Hexagonal Architecture" (2005) | Rule 16: a port earns its place by a present need | Practitioner method | Correct |

---

## 1. Scientific debugging: Zeller, *Why Programs Fail*

- **Citation.** Andreas Zeller, *Why Programs Fail: A Guide to Systematic
  Debugging*. 1st edition: Morgan Kaufmann, October 2005, ISBN 1-55860-866-4
  (978-1-55860-866-5), with a German co-edition by dpunkt.verlag. 2nd edition:
  Morgan Kaufmann, 2009 (the publisher's page shows both 12 June and 22 July
  2009), ISBN 978-0-12-374515-6, 423 pages per the author's site. Read: the
  author's book site (description and table of contents with chapter summaries),
  his slides for chapters 1, 4, 5 and 6, and the chapter "Introduction to
  Debugging" of his later online *The Debugging Book* (2021–2024). **The book's
  own text was not read.**
- **Editions.** The author's site, on the 2nd edition: "the numbering of chapters,
  sections, and exercises is virtually unchanged", so the chapter numbers below
  hold for both.
- **Where the practices are.**
  - Chapter 4, "Reproducing Problems": "The first step in debugging is to
    reproduce the problem in question—that is, to create a test case that causes
    the program to fail in the specified way. The first reason is to bring it under
    control, such that it can be observed. The second reason is to verify the
    success of the fix." (chapter summary, author's site). Section 4.1 is "The First
    Task in Debugging".
  - Chapter 5, "Simplifying Problems": "Once we have reproduced a problem, we must
    simplify it—that is, we must find out which circumstances are not relevant for
    the problem and can thus be omitted. ... We introduce Delta Debugging, an
    automated debugging method that simplifies test cases automatically."
  - Chapter 6, "Scientific Debugging": "Once we have reproduced and simplified the
    problem, we must understand how the failure came to be. The process of
    obtaining a theory that explains some aspect of the universe is known as the
    Scientific Method; it is also the appropriate process for obtaining problem
    diagnostics." Sections include 6.2 "The Scientific Method", 6.4 "Explicit
    Debugging", 6.5 "Keeping a Logbook", 6.6 "Debugging Quick-and-Dirty", 6.8
    "Deriving a Hypothesis".
  - Chapter 1 slides name the whole process "The Traffic Principle": **T**rack the
    problem, **R**eproduce, **A**utomate, **F**ind origins, **F**ocus, **I**solate,
    **C**orrect.
- **The author's terms (chapter 6 slides).** The method in five steps: "1. Observe
  some aspect of the universe. 2. Invent a hypothesis that is consistent with the
  observation. 3. Use the hypothesis to make predictions. 4. Tests the predictions
  by experiments or observations and modify the hypothesis. 5. Repeat 3 and 4 to
  refine the hypothesis." Each worked step is laid out as **Hypothesis,
  Prediction, Experiment, Observation, Conclusion**, and a confirmed theory "is
  called a diagnosis". On the record: "Keep a Notebook. Everything gets written
  down, formally, so that you know at all times where you are, where you've been,
  where you're going, and where you want to get." And a limit on all of it:
  "Suggestion: Go quick and dirty for 10 minutes, and then apply the scientific
  method." In *The Debugging Book*: "you should first try to understand the
  problem, and have a full diagnosis before starting to fix away", and under "Keep
  a Log": "Writing these things down explicitly allow you to keep track of all your
  observations and hypotheses over time."
- **Where hypotheses come from.** The slide "Scientific Method of Debugging" and the
  diagram in *The Debugging Book* feed the hypothesis from four inputs: the problem
  report, the **code**, the run and more runs. Chapter 7, "Deducing Errors",
  derives hypotheses by reasoning from the program code. Zeller does not put
  hypotheses before reading code; he puts observation before hypotheses.
- **Evidence level.** Practitioner method: a textbook that applies the scientific
  method to debugging and gathers the author's research tools. It reports no study
  showing that the explicit process finds bugs faster than an unstructured one.
- **Rule supported.** Rule 18: its opening line, step 1 (reproduce first), step 3
  (hypotheses with predictions), step 4 (one experiment at a time, its outcome
  noted) and step 6 (the diagnosis recorded).

## 2. Minimising the failure-inducing input: Zeller & Hildebrandt, TSE 2002

- **Citation.** Andreas Zeller and Ralf Hildebrandt, "Simplifying and Isolating
  Failure-Inducing Input", *IEEE Transactions on Software Engineering* 28(2):
  183–200, February 2002. DOI
  [10.1109/32.988498](https://doi.org/10.1109/32.988498) (volume, issue, pages
  and date from the Crossref record). Full text read (the authors' copy).
- **What delta debugging is.** "The Delta Debugging algorithm generalizes and
  simplifies some failing test case to a minimal test case that still produces the
  failure; it also isolates the difference between a passing and a failing test
  case."
- **What ddmin does.** "Our minimizing delta debugging algorithm ddmin is fed with a
  failing test case, which it simplifies by successive testing. It stops when a
  minimal test case is reached, where removing any single input entity would cause
  the failure to disappear." It splits the input into *n* parts and tests each part
  ("reduce to subset") and each complement ("reduce to complement"); if neither
  fails it doubles *n* ("increase granularity"). A test returns fail, pass or
  **unresolved** (an input that neither reproduces nor passes, for example one that
  no longer parses). The result is a *local* minimum: the paper notes that finding
  the global minimum needs all subsets ("exponential complexity"), and aims at
  **1-minimality**, where "nothing can be removed without making the failure
  disappear". Worst case about |c|² + 3|c| tests for an input of |c| parts; best
  case, one failure-inducing part, at most 2 log₂|c| tests, a binary search (the
  formulas are read from a PDF whose symbols extract badly). A second algorithm,
  *dd*, isolates a minimal difference between a passing and a failing input.
- **Findings.** "In a case study, the Mozilla web browser crashed after 95 user
  actions. Our prototype implementation automatically simplified the input to 3
  relevant user actions. Likewise, it simplified 896 lines of HTML to the single
  line that caused the failure. The case study required 139 automated test runs, or
  35 minutes on a 500 MHz PC." Further case studies: GCC and UNIX utilities fed
  random (fuzz) input.
- **Limits.** It needs an automated test whose outcome can be repeated (two UNIX
  test outcomes "could not be reproduced deterministically"); unresolved outcomes
  cost more tests. It measures how well the algorithm shrinks input, not whether a
  smaller input makes people debug faster; the case for that is argued (a minimal
  case "subsumes several current and future bug reports"), not measured.
- **Evidence level.** Empirical about the algorithm (proofs of its properties,
  case studies of its cost); practitioner argument for the value of minimising.
- **Rule supported.** Rule 18 step 2. Its wording, "until removing anything more
  makes the failure disappear", is the paper's 1-minimality. The authors also
  recommend "that automated test case simplification be an integrated part of
  automated testing".

## 3. Expand and contract: Sato, "ParallelChange"

- **Citation.** Danilo Sato, "Parallel Change", martinfowler.com bliki, 13 May
  2014, <https://martinfowler.com/bliki/ParallelChange.html>. Full text read.
- **Claim.** "Parallel change, also known as expand and contract, is a pattern to
  implement backward-incompatible changes to an interface in a safe manner, by
  breaking the change into three distinct phases: expand, migrate, and contract."
  - Expand: "you augment the interface to support both the old and the new
    versions."
  - Migrate: "you update all clients using the old version to the new version.
    This can be done incrementally and, in the case of external clients, this will
    be the longest phase."
  - Contract: "Once all usages have been migrated to the new version, you perform
    the contract phase to remove the old version and change the interface so that
    it only supports the new version."
- **Purpose.** It "allows your code to be released in any of these three phases"
  and "lowers the risk of change by allowing you to migrate clients and to test
  the new version incrementally." Even with every caller in hand, "it prevents you
  from spreading breakage across the entire codebase all at once", an alternative
  "to leaning on the compiler to find all the usages that need to be fixed".
- **The stated risk.** "If the contract phase is not executed you might end up in a
  worse state than you started, therefore you need discipline to finish the
  transition successfully."
- **Origin.** "This technique was first documented as a refactoring strategy by
  Joshua Kerievsky in 2006 and presented in his talk The Limited Red Society ...
  in 2010."
- **Evidence level.** Practitioner method.
- **Rule supported.** Rule 1 (a wide change goes as a parallel change) and `/plan`
  step 5.

## 4. Test smells: Meszaros, *xUnit Test Patterns*

- **Citation.** Gerard Meszaros, *xUnit Test Patterns: Refactoring Test Code*,
  Addison-Wesley Professional (Addison-Wesley Signature Series, Fowler), 21 May
  2007, 944 pp. per the publisher, ISBN 978-0-13-149505-0. Read: the author's site
  xunitpatterns.com (the pages below). **Caveat:** the site is the book's
  pre-publication draft; each page says "The book has now been published and the
  content of this chapter has likely changed substanstially [sic]" and gives the
  printed page. The printed text was not read. The draft's cross-reference
  placeholders "(page X)" are left out of the quotes below.
- **Tests coupled to the implementation.**
  - **Fragile Test** (smell; book p. 239): "A test fails to compile or run when the
    system under test (SUT) is changed in ways that do not affect the part the test
    is exercising." Meszaros groups its causes into four "sensitivities":
    Interface, Behavior, Data and Context Sensitivity.
  - **Overspecified Software**, "Also known as: Overcoupled Test" (a cause of
    Fragile Test, filed as a form of Behavior Sensitivity): "A test says too much
    about how the software should be structured or behave." It is "characterized by
    the extensive use of Mock Objects to build layer-crossing tests. The main issues
    is that the tests describe how the software should do something, not what it
    should achieve. That is, the tests will only pass if the software is implemented
    a particular way." This is the name for a test coupled to the implementation.
  - **Behavior Sensitivity** on its own is not that: "Behavior Sensitivity is when
    changes to the SUT cause other tests to fail", because the behaviour a test
    uses to set up or to verify has changed. It is a test leaning on *other*
    behaviour, not on internal structure.
  - The cure he names is a principle, **Use the Front Door First**: "When all
    choices are equally effective we should use round trip tests to test our system
    under test (SUT)", through its public interface with State Verification.
    "Overuse of Behavior Verification and Mock Objects can result in Overspecified
    Software ... and tests that are more brittle and that may discourage developers
    from doing desirable refactorings." Where a slow or unavailable dependency must
    be replaced, "using a Fake Object is preferable because it encodes fewer
    assumptions into the test".
- **Verifying through a side channel.** **Back Door Manipulation** ("Also known as:
  Layer-Crossing Test"; book p. 327) is a *pattern*, not a smell: "We set up the
  test fixture or verify the outcome by going through a back door (such as direct
  database access.)" Its cost: "The main drawback of Back Door Manipulation is that
  our tests ... are now much more closely coupled to the design decisions we make
  about how the state of the SUT is represented. If those decisions need to be
  changed, we may encounter Fragile Tests." He recommends it where the stored state
  is the requirement: round-trip tests of create and read "won't detect certain
  types of systemic problems such putting information into the wrong database
  column", so a layer-crossing test that checks the database directly is the
  answer there. Back Door Setup is also offered to make slow fixtures fast.
- **Close to a tautological assertion.**
  - **Production Logic in Test** is a *cause* of the smell **Conditional Test Logic**
    (book p. 200), not a smell of its own. A common solution to many expected values
    "is to use a Calculated Value (see Derived Value) based on the inputs. The
    potential downfall ... is when we find ourselves replicating the logic we expect
    the SUT to contain inside our test to calculate the expected value." The cure:
    "If at all possible, it is better to enumerate the sets of pre-calculated values
    with which to test the SUT."
  - **Derived Value** ("Also known as: Calculated Values"; book p. 718) is a
    recommended pattern: expected values may be computed from the inputs when the
    relation is "defined in the requirements". Its limit: "we could have the same
    math error (e.g. rounding errors) in the SUT and the tests. To be safe, we might
    want to code a few of the pathological test cases using Literal Values".
  - The word "tautological" is not Meszaros's; none of the pages read uses it.
- **Evidence level.** Practitioner method (a pattern catalogue from consulting
  practice).
- **Rule supported.** Rule 17, "Blind to the internals" and "An independent
  expectation". See Corrections 1–3 for how the rule cites him.

## 5. Red before green: Beck, *Test-Driven Development: By Example*, and "Canon TDD"

- **Citation.** Kent Beck, *Test Driven Development: By Example*, Addison-Wesley
  Professional (Addison-Wesley Signature Series, Beck), published 8 November 2002,
  © 2003, 240 pp., ISBN 0-321-14653-0 (978-0-321-14653-3). Read: the preface and
  the table of contents on the publisher's page. Kent Beck, "Canon TDD", *Software
  Design: Tidy First?* (his newsletter), 11 December 2023,
  <https://tidyfirst.substack.com/p/canon-tdd>. Full text read.
- **The cycle, in the preface.** "In Test-Driven Development, you: Write new code
  only if you first have a failing automated test. Eliminate duplication. ... The
  two rules imply an order to the tasks of programming: 1. Red—write a little test
  that doesn't work, perhaps doesn't even compile at first 2. Green—make the test
  work quickly, committing whatever sins necessary in the process 3.
  Refactor—eliminate all the duplication created in just getting the test to work.
  Red/green/refactor. The TDD's mantra." The preface also limits it: security and
  concurrency are "two topics where TDD is not sufficient to mechanically
  demonstrate that the goals of the software have been met". Part III includes
  chapters 26 "Red Bar Patterns" and 28 "Green Bar Patterns".
- **One test at a time ("Canon TDD").** The workflow: "Write a list of the test
  scenarios you want to cover; Turn exactly one item on the list into an actual,
  concrete, runnable test; Change the code to make the test (& all previous tests)
  pass (adding items to the list as you discover them); Optionally refactor to
  improve the implementation design; Until the list is empty, go back to #2". Named
  mistakes: "convert all the items on the Test List into concrete tests, then make
  them pass one at a time"; "copying actual, computed values & pasting them into
  the expected values of the test. That defeats double checking, which creates much
  of the validation value of TDD"; "mixing refactoring into making the test pass".
- **Evidence level.** Practitioner method. The preface's defect claims are stated as
  conditionals ("it might be possible to dramatically reduce the defect density").
- **Rule supported.** Rule 17, "Failing first" (one behaviour at a time; a list of
  cases is fine, a batch of written tests is not), and "An independent
  expectation" (Beck's "double checking").

## 6. "Make the change easy, then make the easy change": Beck, 2012

- **Citation.** Kent Beck (@KentBeck), tweet, 25 September 2012, 23:07 UTC,
  <https://twitter.com/KentBeck/status/250733358307500032>. Text read from the
  tweet's record (Twitter's syndication endpoint for that ID).
- **Exact wording.** "for each desired change, make the change easy (warning: this
  may be hard), then make the easy change"
- **What is attached.** The warning is inside the sentence: making the change easy
  "may be hard". The tweet does not say how the two parts are committed; that the
  structural part changes no behaviour and is committed apart is the method's own
  rule (Beck's *Tidy First?*, 2023, separates tidying from behaviour changes; see
  `refactoring-lenses.md`).
- **Evidence level.** Practitioner method.
- **Rule supported.** Rule 6 ("Between cycles, refactoring is part of building")
  and `/plan` step 5 (the structural slice first).

## 7. Design it twice: Ousterhout, *A Philosophy of Software Design*

- **Citation.** John K. Ousterhout, *A Philosophy of Software Design*, Yaknyam
  Press: 1st edition 2018, 2nd edition July 2021. Read: the author's book page
  (on the 2nd edition) and an unofficial reproduction of the 1st edition's chapter
  11 (a translation project's English text). **The publisher's copy was not read**;
  the scanned 2nd-edition extract on the author's site has no extractable text.
- **Where.** Chapter 11, "Design it Twice", in the 1st edition (from the unofficial
  copy and several summaries). The 2nd edition adds a chapter "Decide What Matters"
  and reworks chapter 6; whether "Design it Twice" is still chapter 11 there is
  **unverified**.
- **Claim, in the author's words (unofficial copy).** "Designing software is hard,
  so it's unlikely that your first thoughts about how to structure a module or
  system will produce the best design. You'll end up with a much better result if
  you consider multiple options for each major design decision: design it twice."
  "Try to pick approaches that are radically different from each other; you'll
  learn more that way." Each alternative is sketched ("a few of the most important
  methods"), its pros and cons listed, ease of use for higher-level software first;
  "The best choice may be one of the alternatives, or you may discover that you can
  combine features of multiple alternatives into a new design that is better than
  any of the original choices." "The design-it-twice principle can be applied at
  many levels in a system": the interface, then the implementation, then larger
  decompositions. Cost: "For a smaller module such as a class, you may not need
  more than an hour or two to consider alternatives." It also "improves your design
  skills".
- **What it is not.** Ousterhout describes one designer sketching alternatives.
  Having agents sketch the alternatives in parallel is the method's own
  adaptation, not his.
- **Evidence level.** Practitioner method.
- **Rule supported.** `/plan` step 4.

## 8. Seams and characterization tests: Feathers

- **Citation.** Michael C. Feathers, *Working Effectively with Legacy Code*, Prentice
  Hall (Robert C. Martin Series), 22 September 2004, © 2005, 464 pp., ISBN
  978-0-13-117705-5. Read: the publisher's sample chapters 1 and 4 and its table
  of contents. Also read, by the same author: "Working Effectively With Legacy
  Code", Object Mentor paper, last changed 9 April 2002 (the book's forerunner);
  and "Characterization Testing", his blog, 8 August 2016.
- **Seam (book, chapter 4, "The Seam Model").** "A seam is a place where you can
  alter behavior in your program without editing in that place." "Every seam has an
  enabling point, a place where you can make the decision to use one behavior or
  another." His seams are preprocessing, link and object seams: places to
  substitute behaviour so that code can be tested, often deep inside it. A seam is
  not, in his use, a public interface.
- **Characterization test.** Chapter 13 is "I Need to Make a Change but I Don't Know
  What Tests to Write" (table of contents). The book's definition was not read. In
  the author's own later words (2016): "The purpose of characterization testing is
  to document your system's actual behavior, not check for the behavior you wish
  your system had." The procedure is to write an assertion with a dummy expected
  value, run it, and paste in what the code actually produced: "supplying a dummy
  expectation value, and then running the test to find the the actual value." An
  uncovered oddity stays pinned: "if you haven't determined that the behavior you've
  uncovered is a bug, it's often a good idea to leave the test in place." "When a
  system goes into production, in a way, it becomes its own specification." In the
  2002 paper, the same idea as "test coverings": "correct behavior is defined by what
  the set of classes did yesterday, not by any external standard of correctness",
  and "legacy code, i.e, code without tests".
- **Evidence level.** Practitioner method.
- **Rule supported.** Rule 6 step 3 (a path with no test gets a characterization
  test before it moves). It also bears on rule 17: a characterization test takes
  its expected value from the code on purpose, which rule 17's "independent
  expectation" forbids for other tests (see Implications).

## 9. Tracer bullets: Hunt & Thomas, *The Pragmatic Programmer*

- **Citation.** Andrew Hunt and David Thomas, *The Pragmatic Programmer: From
  Journeyman to Master*, Addison-Wesley, published 20 October 1999, © 2000, ISBN
  0-201-61622-X. David Thomas and Andrew Hunt, *The Pragmatic Programmer: Your
  Journey to Mastery, 20th Anniversary Edition*, Addison-Wesley, published 13
  September 2019, © 2020, ISBN 978-0-13-595705-9. Read: both tables of contents
  (publisher), the 1999 sample pages (front matter and chapter 3), the 2019 tips
  list (pragprog.com), and Bill Venners, "Tracer Bullets and Prototypes", Artima, 21
  April 2003 (an interview with both authors). **The tracer-bullet section itself
  was not read in either edition.**
- **Where.** 1999: chapter 2, "A Pragmatic Approach", section 10 "Tracer Bullets",
  p. 48. 2019: chapter 2, Topic 12 "Tracer Bullets", p. 51, Tip 20: "Use Tracer
  Bullets to Find the Target. Tracer bullets let you home in on your target by
  trying things and seeing how close they land."
- **The idea, in the authors' words (Artima).** Thomas: "Let's try and produce
  something really early on that we can actually give to the user to see how close
  we will be to the target." Hunt: "Central to tracer bullet development is the idea
  of a skeleton application, in which one thin line of execution goes end to end
  ... all the way from the UI, through business logic, through whatever else is in
  the middle, all the way to a database." Then "adding one feature at a time".
  Unlike a prototype, tracer code is kept: "Prototypes are designed to be thrown
  away."
- **On debugging (1999, section 18 "Debugging", read in the sample).** "The best way
  to start fixing a bug is to make it reproducible. After all, if you can't
  reproduce it, how will you know if it is ever fixed? But we want more than a bug
  that can be reproduced by following some long series of steps; we want a bug that
  can be reproduced with a single command." Also "Always try to discover the root
  cause of a problem, not just this particular appearance of it." The 2019 edition
  adds Tip 31, "Failing Test Before Fixing Code: Create a focussed test that reveals
  the bug before you try fixing it."
- **Evidence level.** Practitioner method.
- **Rule supported.** Rule 1 (one vertical slice per commit) and `/plan` step 5;
  the debugging passages support rule 18 step 1 (one command) and step 5 (a failing
  test before the fix).

## 10. YAGNI: Extreme Programming, Jeffries, Fowler

- **Jeffries.** Ron Jeffries, "You're NOT gonna need it!", ronjeffries.com
  (XProgramming), © 4 April 1998. Full text read. "Always implement things when you
  actually need them, never when you just foresee that you need them." "The best way
  to implement code quickly is to implement less of it. The best way to have fewer
  bugs is to implement less code." His example is a getter written now and a setter
  not written "because 'we're going to need it'".
- **Fowler.** Martin Fowler, "Yagni", bliki, 26 May 2015,
  <https://martinfowler.com/bliki/Yagni.html>. Full text read. Origin: "an early
  conversation between Kent Beck and Chet Hendrickson on the C3 project. Chet came
  up to Kent with a series of capabilities that the system would soon need, to each
  one Kent replied 'you aren't going to need it'." "Yagni is a way to refer to the
  XP practice of Simple Design (from the first edition of The White Book, the second
  edition refers to the related notion of 'incremental design')." Scope: "Yagni
  only applies to capabilities built into the software to support a presumptive
  feature, it does not apply to effort to make the software easier to modify. Yagni
  is only a viable strategy if the code is easy to change, so expending effort on
  refactoring isn't a violation of yagni because refactoring makes the code more
  malleable." "Yagni is not a justification for neglecting the health of your code
  base. Yagni requires (and enables) malleable code." And: "yagni only applies when
  you introduce extra complexity now that you won't take advantage of until later."
- **Beck.** Kent Beck, *Extreme Programming Explained: Embrace Change*,
  Addison-Wesley, published 5 October 1999, © 2000, ISBN 0-201-61641-6. Read: the
  preface and table of contents on the publisher's page. The preface states the
  practice: "If simplicity is good, we'll always leave the system with the simplest
  design that supports its current functionality (the simplest thing that could
  possibly work)." Whether the book uses the words "you aren't going to need it" is
  **unverified** (chapter 17, "Design Strategy", could not be read).
- **Evidence level.** Practitioner method, all three.
- **Rule supported.** Rule 14 ("Nothing speculative") and rule 16 (a port for a need
  that has not arrived is speculative). Fowler's scope line supports rule 6's
  structural commit: making a change easy is not a YAGNI violation.

## 11. Debugging rules: Agans, *Debugging* (2002)

- **Citation.** David J. Agans, *Debugging: The 9 Indispensable Rules for Finding
  Even the Most Elusive Software and Hardware Problems*, AMACOM, 2002, ISBN
  0-8144-7168-4; paperback 2006, ISBN 978-0-8144-7457-0. The author's site gives
  "© 2002 David J. Agans ... Published by AMACOM Books" and the ISBN; the subtitle is
  from retail and catalogue listings. Read: the author's excerpts of chapter 1
  ("Introduction") and chapter 2 ("The Rules—Suitable for Framing") and his poster,
  all from the Internet Archive's copies of debuggingrules.com (the live site
  refuses automated fetches).
- **The nine rules (chapter 2 and poster, listed one per line).** Understand the
  system. Make it fail. Quit thinking and look. Divide and conquer. Change one
  thing at a time. Keep an audit trail. Check the plug. Get a fresh view. If you
  didn't fix it, it ain't fixed.
- **Basis.** Chapter 1: "When it took us a long time to find a bug, it was because
  we had neglected some essential, fundamental rule; once we applied the rule, we
  quickly found the problem", and "People who excelled at quick debugging inherently
  understood and applied these rules."
- **Not read.** Chapters 3–11, one per rule, and the sub-rules under each.
- **Evidence level.** Practitioner method (the author's experience and war stories).
- **Rule supported.** Rule 18: step 1 ("Make it fail"), step 4 ("Change one thing at
  a time", "Keep an audit trail"), step 5 ("If you didn't fix it, it ain't fixed").
  "Quit thinking and look" bears on step 3: it puts looking at the failure before
  theorising about it.

## 12. Ubiquitous Language: Evans, *Domain-Driven Design*

- **Citation.** Eric Evans, *Domain-Driven Design: Tackling Complexity in the Heart
  of Software*, Addison-Wesley Professional, published 20 August 2003, © 2004, 560
  pp., ISBN 0-321-12521-5 (978-0-321-12521-7). Read: the table of contents on the
  publisher's page, and Eric Evans, *Domain-Driven Design Reference: Definitions and
  Pattern Summaries*, Domain Language, Inc., 2015 (CC BY 4.0), the author's own
  summary of the patterns. **The book's text was not read.**
- **Where.** Part I, "Putting the Domain Model to Work", chapter 2, "Communication
  and the Use of Language"; its first section is "Ubiquitous Language", followed by
  "Modeling Out Loud" and "One Team, One Language".
- **Claim (DDD Reference).** Definition: "A language structured around the domain
  model and used by all team members within a bounded context to connect all the
  activities of the team with the software." The problem: "The terminology of
  day-to-day discussions is disconnected from the terminology embedded in the code
  (ultimately the most important product of a software project)." "Translation
  blunts communication and makes knowledge crunching anemic." The pattern: "Use the
  model as the backbone of a language. Commit the team to exercising that language
  relentlessly in all communication within the team and in the code. Within a
  bounded context, use the same language in diagrams, writing, and especially
  speech. Recognize that a change in the language is a change to the model. ...
  Then refactor the code, renaming classes, methods, and modules to conform to the
  new model." And "context: The setting in which a word or statement appears that
  determines its meaning."
- **Evidence level.** Practitioner method.
- **Rule supported.** `GLOSSARY.md` ("Where knowledge lives") and `/plan` step 4
  (terms checked against the glossary). Evans scopes one meaning per term to one
  bounded context.

## 13. Ports and adapters: Cockburn, "Hexagonal Architecture"

- **Citation.** Alistair Cockburn, "The Hexagonal (Ports & Adapters) Architecture",
  HaT Technical Report 2005.02, dated 2005-09-04 ("v 0.9 to be updated after reader
  comments"), on the author's site, <https://alistair.cockburn.us/hexagonal-architecture/>.
  Full text read.
- **Justification, present tense.** Opening: "Create your application to work
  without either a UI or a database so you can run automated regression-tests
  against the application, work when the database becomes unavailable, and link
  applications together without any user involvement." Intent: "Allow an
  application to equally be driven by users, programs, automated test or batch
  scripts, and to be developed and tested in isolation from its eventual run-time
  devices and databases." The motivation is two present problems: business logic
  leaking into the UI, so it "can't neatly be tested with automated test suites",
  and logic tied to a database that, when down or reworked, stops the programmers.
- **What varies behind a port.** "A port identifies a purposeful conversation. There
  will typically be multiple adapters for any one port", and his list includes "a
  test harness" and "a mock (in-memory) database" beside the real ones. "The ultimate
  benefit of a ports and adapters implementation is the ability to run the
  application in a fully isolated mode."
- **How many.** His ports are few and at the application's edge: "two, three, or four
  (four is most I have encountered to date)"; "What exactly a port is and isn't is
  largely a matter of taste", and neither one port per use case nor only two
  "appears optimal".
- **Evidence level.** Practitioner method.
- **Rule supported.** Rule 16: "A port earns its place when something already varies
  behind it: a second implementation, or a test that must replace the real one
  today". Cockburn supports both halves: a test harness or an in-memory database is
  itself an adapter of the port.

---

## Implications for the wording of the rules

What the sources said that the rules, as first worded on 2026-11-30, did not.
Each has since been applied to METHOD.md and COMMANDS.md, except 7, which
explains the rule rather than changing it.

1. **Rule 17, back door.** "checks the result through a back door such as the
   database ... which is what Meszaros calls a fragile test" overstates him. Back
   Door Manipulation is his pattern, whose *risk* is Fragile Test, and he recommends
   it where the stored state is what is required (persistence; here also row-level
   security). Closer: a test goes through the front door first (his principle "Use
   the Front Door First"); it checks the database only when the stored state is the
   behaviour, through one helper.
2. **Rule 17, independent expectation, against rule 6, characterization tests.** A
   characterization test (Feathers) takes its expected value from what the code
   does, on purpose; Beck calls the same act a mistake in TDD. Both are right for
   their purpose. The rule should name the exception: a characterization test pins
   current behaviour before a move, and is named as such.
3. **Rule 17, derivation.** Meszaros recommends deriving expected values from the
   requirement (Derived Value) and condemns only replicating the code's logic
   (Production Logic in Test). "Never derived the way the code derives it" matches
   him; "comes from outside the code" should allow a derivation stated in the
   specification, with a few literal cases for the edges.
4. **Rule 17, "seam".** If the word returns, Feathers's seam is a place to
   substitute behaviour, not a public interface. The current wording ("the public
   interface") avoids the clash.
5. **Rule 18, quick first.** Zeller himself suggests "quick and dirty for 10
   minutes, and then apply the scientific method". The rule could allow a short
   bounded attempt before the full loop, or say why it does not.
6. **Rule 18, hypotheses and code.** No primary source found puts hypotheses before
   reading code. Zeller lists the code as one source of hypotheses and starts from
   observation; Agans's "Quit thinking and look" warns against theorising instead of
   observing. What both support: hypotheses come after the failure has been
   reproduced and looked at, each with a prediction. Showing them to the developer
   first is the method's own step, without a source.
7. **Rule 18 step 2.** "until removing anything more makes the failure disappear" is
   1-minimality. It is a local minimum, and the reduction is cheap only with an
   automated, repeatable check, which step 1 already demands.
8. **Rule 6, Beck's line.** The tweet says "for each desired change" and carries
   "(warning: this may be hard)". Quoting it whole keeps the warning, which is the
   reason the structural commit is a step of its own.
9. **Rule 1, parallel change.** Sato's stated risk is a contract phase that never
   happens. The rule could require the contract step to go on the list (rule 3) when
   the expand commit lands.
10. **`/plan` step 4, design it twice.** Ousterhout's practice is one designer,
    radically different sketches, a pros-and-cons list, possibly a combined result,
    at the interface and again at the implementation. "In parallel and under
    different constraints" is an adaptation and should be attributed as such.
11. **`/plan` step 5, "in the order of the layers".** Tracer bullets argue for one
    thin path end to end first, then a feature at a time. Slices ordered by layer
    (all of core, then all of the API) can become horizontal; each slice should stay
    end to end, with the layers ordering the work inside it.
12. **`GLOSSARY.md`.** Evans's "one language" holds within one bounded context. A
    project with several contexts may need a term defined per context rather than
    once for the project. He also ties the glossary to code: a change in the language
    is a change to the model, and the code is renamed to match.

## Corrections

Details in the brief that were wrong or incomplete, and what is right:

1. **Meszaros, "Behavior Sensitivity".** Not the name for tests coupled to the
   implementation. It means tests failing because behaviour they use for setup or
   verification changed. The names for coupling are **Fragile Test** (the smell) and
   its cause **Overspecified Software** (also known as Overcoupled Test).
2. **Meszaros, "Back Door Manipulation".** A pattern, not a smell, also known as
   Layer-Crossing Test, recommended for persistence tests; its drawback is coupling
   that leads to Fragile Tests.
3. **Meszaros, "Production Logic in Test".** The name is right, but it is a cause of
   the smell **Conditional Test Logic**, and Meszaros recommends **Derived Value** for
   expected values derived from the requirement. "Tautological test" is not his
   term. Beck's "Canon TDD" ("defeats double checking") is the more direct primary
   source for that rule.
4. **xunitpatterns.com as the primary source.** It is the author's pre-publication
   draft, which warns that the printed chapters changed. Cite the book with the page
   the site gives (Fragile Test p. 239, Conditional Test Logic p. 200, Back Door
   Manipulation p. 327, Derived Value p. 718).
5. **Beck, "make the change easy".** The date (September 2012) is right: 25 September
   2012. The exact wording starts "for each desired change" and includes "(warning:
   this may be hard)".
6. **YAGNI's origin.** Not shown to be a phrase of *Extreme Programming Explained*.
   Per Fowler it began in a conversation between Beck and Chet Hendrickson on the C3
   project and names the Simple Design practice of the book's 1st edition. The
   earliest primary text found is Jeffries, 4 April 1998. *XP Explained* was
   published 5 October 1999 (© 2000).
7. **Ousterhout, "Design it twice".** Chapter 11 is right for the 1st edition. The
   parallel-agents form attributed to it in `/plan` is not his.
8. **Feathers, "seam".** A seam is a place to alter behaviour without editing there,
   not a public interface.
9. **Zeller, "debugging log".** His terms are "logbook" (section 6.5 "Keeping a
   Logbook"), "Keep a Notebook" (slides) and "Keep a Log" (*The Debugging Book*).

Correct as given: Zeller 2005 and 2009 (1st edition October 2005, Morgan Kaufmann,
with a dpunkt co-edition); Zeller & Hildebrandt, TSE 28(2), 2002 (pages 183–200);
Sato 2014 (13 May); Meszaros 2007; Beck 2002/2003 (published November 2002, ©
2003); Ousterhout 2018 and 2021; Feathers 2004 (© 2005); Hunt & Thomas 1999 (©
2000) and 2019 (© 2020); Fowler, "Yagni", 2015; Agans 2002 (AMACOM); Evans 2003 (©
2004); Cockburn 2005.

## Unverified

- *Why Programs Fail*: the book's text. Chapter titles, summaries and section titles
  come from the author's site; the five-step method, the notebook and the
  "10 minutes" suggestion from his slides; the rest from *The Debugging Book*.
- Zeller & Hildebrandt: the exact symbols of the worst-case formula (the PDF's
  mathematics extracts badly; |c|² + 3|c| is the reading).
- *xUnit Test Patterns*: the printed text; only the draft pages were read.
- *Test-Driven Development: By Example*: only the preface and the table of contents;
  the "Test List" and "One Step Test" patterns were not read in Beck's wording.
- *A Philosophy of Software Design*: the chapter text comes from an unofficial
  reproduction of the 1st edition; the 2nd edition's chapter number for "Design it
  Twice" is unknown.
- *Working Effectively with Legacy Code*: the book's definition of a characterization
  test, chapter 13, and the definition of legacy code as code without tests in the
  book's wording (the 2002 paper says "legacy code, i.e, code without tests").
- *The Pragmatic Programmer*: the tracer-bullet section in either edition; only the
  tip, the tables of contents and the 2003 interview were read.
- *Extreme Programming Explained*: whether "you aren't going to need it" appears in
  it, and chapter 17.
- *Debugging* (Agans): chapters 3–11 and the sub-rules; the full subtitle is from
  listings, not from the author or the publisher.
- *Domain-Driven Design*: the book's text; the claims come from the author's 2015
  *DDD Reference*.

## Sources

Debugging

- Zeller, A. (2005; 2nd ed. 2009). Why Programs Fail: A Guide to Systematic Debugging. Morgan Kaufmann. Author's site <https://www.whyprogramsfail.com/>; contents <https://www.whyprogramsfail.com/toc.php>; slides <https://www.whyprogramsfail.com/slides.php> (chapter 6: <https://www.whyprogramsfail.com/pdf/ScientificMethod.pdf>); 1st ed. <https://shop.elsevier.com/books/why-programs-fail/zeller/978-1-55860-866-5>; 2nd ed. <https://shop.elsevier.com/books/why-programs-fail/zeller/978-0-12-374515-6>; <https://www.st.cs.uni-saarland.de/publications/details/zeller-bookb-2005>
- Zeller, A. (2024). Introduction to Debugging. In The Debugging Book. <https://www.debuggingbook.org/html/Intro_Debugging.html>
- Zeller, A., Hildebrandt, R. (2002). Simplifying and Isolating Failure-Inducing Input. IEEE TSE 28(2), 183–200. <https://doi.org/10.1109/32.988498>; authors' copy <https://www.st.cs.uni-saarland.de/papers/tse2002/tse2002.pdf>
- Agans, D. J. (2002). Debugging: The 9 Indispensable Rules for Finding Even the Most Elusive Software and Hardware Problems. AMACOM. Author's site (archived) <https://web.archive.org/web/2006/http://www.debuggingrules.com/Get_the_book.html>; chapter 2 excerpt <https://web.archive.org/web/2006/http://www.debuggingrules.com/Debugging_CH2.PDF>; chapter 1 excerpt <https://web.archive.org/web/2007/http://www.debuggingrules.com/Debugging_CH1.PDF>; poster <https://web.archive.org/web/2006/http://www.debuggingrules.com/debuggingrules.jpg>

Tests

- Meszaros, G. (2007). xUnit Test Patterns: Refactoring Test Code. Addison-Wesley. <https://www.informit.com/store/xunit-test-patterns-refactoring-test-code-9780131495050>; author's site <http://xunitpatterns.com/>: Fragile Test <http://xunitpatterns.com/Fragile%20Test.html>, Back Door Manipulation <http://xunitpatterns.com/Back%20Door%20Manipulation.html>, Conditional Test Logic <http://xunitpatterns.com/Conditional%20Test%20Logic.html>, Derived Value <http://xunitpatterns.com/Derived%20Value.html>, Principles of Test Automation <http://xunitpatterns.com/Principles%20of%20Test%20Automation.html>
- Beck, K. (2002, © 2003). Test Driven Development: By Example. Addison-Wesley. <https://www.informit.com/store/test-driven-development-by-example-9780321146533>
- Beck, K. (2023). Canon TDD. <https://tidyfirst.substack.com/p/canon-tdd>
- Feathers, M. C. (2004, © 2005). Working Effectively with Legacy Code. Prentice Hall. <https://www.informit.com/store/working-effectively-with-legacy-code-9780131177055>; sample chapter 4 <https://www.informit.com/content/images/0131177052/samplechapter/0131177052_ch04.pdf>
- Feathers, M. (2002). Working Effectively With Legacy Code. Object Mentor. <https://web.archive.org/web/2007/http://www.objectmentor.com/resources/articles/WorkingEffectivelyWithLegacyCode.pdf>
- Feathers, M. (2016). Characterization Testing. <https://michaelfeathers.silvrback.com/characterization-testing>

Wide changes and refactoring as part of building

- Sato, D. (2014). Parallel Change. <https://martinfowler.com/bliki/ParallelChange.html>
- Beck, K. (2012). "for each desired change, make the change easy (warning: this may be hard), then make the easy change". <https://twitter.com/KentBeck/status/250733358307500032>

Planning

- Ousterhout, J. K. (2018; 2nd ed. 2021). A Philosophy of Software Design. Yaknyam Press. <https://web.stanford.edu/~ouster/cgi-bin/book.php>; unofficial copy of 1st-ed. chapter 11 <https://yingang.github.io/aposd-zh/en/ch11.html>
- Hunt, A., Thomas, D. (1999, © 2000). The Pragmatic Programmer: From Journeyman to Master. Addison-Wesley. <https://www.informit.com/store/pragmatic-programmer-from-journeyman-to-master-9780201616224>; sample pages <https://www.informit.com/content/images/9780201616224/samplepages/020161622X.pdf>
- Thomas, D., Hunt, A. (2019, © 2020). The Pragmatic Programmer, 20th Anniversary Edition. Addison-Wesley. <https://pragprog.com/titles/tpp20/the-pragmatic-programmer-20th-anniversary-edition/>; contents <https://www.informit.com/store/pragmatic-programmer-your-journey-to-mastery-20th-anniversary-9780135957059>; tips <https://pragprog.com/tips/>
- Venners, B. (2003). Tracer Bullets and Prototypes: A Conversation with Andy Hunt and Dave Thomas. <https://www.artima.com/articles/tracer-bullets-and-prototypes>

YAGNI and ports

- Jeffries, R. (1998). You're NOT gonna need it! <https://ronjeffries.com/xprog/articles/practices/pracnotneed/>
- Fowler, M. (2015). Yagni. <https://martinfowler.com/bliki/Yagni.html>
- Beck, K. (1999, © 2000). Extreme Programming Explained: Embrace Change. Addison-Wesley. <https://www.informit.com/store/extreme-programming-explained-embrace-change-9780201616415>
- Cockburn, A. (2005). The Hexagonal (Ports & Adapters) Architecture. HaT Technical Report 2005.02. <https://alistair.cockburn.us/hexagonal-architecture/>

The domain's language

- Evans, E. (2003, © 2004). Domain-Driven Design: Tackling Complexity in the Heart of Software. Addison-Wesley. <https://www.informit.com/store/domain-driven-design-tackling-complexity-in-the-heart-9780321125217>
- Evans, E. (2015). Domain-Driven Design Reference: Definitions and Pattern Summaries. Domain Language, Inc. <https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf>
