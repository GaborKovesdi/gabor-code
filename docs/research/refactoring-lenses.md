# The evidence behind the refactoring lenses

Research date: 2026-11-30.

## Purpose

Rule 6 of `METHOD.md` refactors a module through several lenses run in parallel,
and records a Refactoring Decision Record where two lenses disagree. This file is
the evidence behind each lens: what each source actually says or found, how strong
that evidence is, and where the lenses contradict each other. Read it before citing
a lens in a review, a refactoring plan or a decision record, and cite only what is
marked verified here. Every claim was checked against a primary source (the paper,
the book's publisher or author, the author's own page); where only an abstract or a
sample chapter could be read, the entry says so, and what could not be checked is
marked **unverified**.

Evidence levels used below:

- **empirical**: a study with data, a stated method and stated limits;
- **partly empirical**: a practitioner's method backed by the author's own data or
  by data that was not peer reviewed;
- **school of thought**: a practitioner's or designer's argument from experience
  and examples, without data.

## Summary

| Lens | The question it asks of the code | Sources | Evidence level | Citation status |
| --- | --- | --- | --- | --- |
| 1. Change history / hotspots | Where does change concentrate, where have faults been, and is the code there hard to work with? | Nagappan & Ball 2005; Tornhill 2015/2024 (+ Tornhill & Borg 2022); Graves et al. 2000; Kim et al. 2007; Ostrand et al. 2004/2005 | Nagappan & Ball, Graves, Kim, Ostrand: empirical. Tornhill: partly empirical | Nagappan & Ball: **corrected** (what it shows). Tornhill: **corrected** (minor, the formula). Kim: correct. Ostrand 2005: bibliography only, content from the 2004 paper |
| 2. Code smells | Which recognised design flaws does the code carry, and do they sit where change and faults happen? | Fowler 1999/2018; Khomh et al. 2012; Palomba et al. 2018; Sjøberg et al. 2013 (counter-evidence) | Fowler: school of thought. Khomh, Palomba, Sjøberg: empirical | Fowler: **corrected** (who coined "smell"). Khomh: correct (abstract only). Palomba: correct, finding **extended** |
| 3. Deep modules / information hiding | Does each module hide a decision likely to change, behind an interface simpler than what it hides? | Parnas 1972; Ousterhout 2018/2021 | School of thought | Correct |
| 4. Small units / readability | Can a reader understand each unit without holding too much in mind? | Martin 2008/2025; Muñoz Barón et al. 2020; Lavazza et al. 2023 | Martin: school of thought. Muñoz Barón, Lavazza: empirical (about a metric) | Martin: correct (edition to name). Muñoz Barón: citation correct, **corrected** (what it shows) |
| 5. Coupling and economics | Which elements must change together, and does restructuring now pay before the next change? | Beck 2023; Metz 2016 | School of thought | Correct |
| 6. Safety | Can the move be made without changing behaviour, in steps that each leave the code working? | Feathers 2004; Ellnestam & Brolund 2014; Bavota et al. 2012; Kim et al. 2012/2014 | Feathers, Mikado: school of thought. Bavota, Kim: empirical | Correct; Kim **corrected** (the 2014 version revises the 2012 defect result) |
| Cross-lens: DRY | Is each piece of knowledge stated once? | Hunt & Thomas 1999/2019 | School of thought | Correct; the 2019 edition narrows it |
| Cross-lens: YAGNI / ports | Is this structure needed now? | Jeffries 1998; Fowler 2015; Cockburn 2005 | School of thought | Correct |

---

## Lens 1: Change history and hotspots

### Nagappan & Ball, ICSE 2005

- **Citation.** Nachiappan Nagappan and Thomas Ball, "Use of Relative Code Churn
  Measures to Predict System Defect Density", *Proceedings of the 27th
  International Conference on Software Engineering (ICSE '05)*, St. Louis, MO,
  May 2005, pp. 284–292. DOI [10.1145/1062455.1062514](https://doi.org/10.1145/1062455.1062514).
  Nagappan was at North Carolina State University, as a summer intern at Microsoft
  Research when the work was done. Full text read.
- **Sample and method.** One system: Windows Server 2003, churn measured between
  the release and Service Pack 1. 44.97 million LOC, 2,465 binaries compiled from
  96,189 files; defects counted per binary. Eight *relative* measures (M1–M8):
  churned LOC / total LOC, deleted LOC / total LOC, files churned / file count,
  churn count / files churned, weeks of churn / file count, lines worked on /
  weeks of churn, churned LOC / deleted LOC, lines worked on / churn count.
  Spearman correlations, multiple regression, step-wise regression, PCA, a 2/3
  build and 1/3 test data split repeated on three random samples, discriminant
  analysis.
- **Findings.** "while absolute measures of code churn are poor predictors of
  defect density, our set of relative measures of code churn is highly predictive
  of defect density." The absolute model (LOC, churned LOC, churn count, and so on)
  had R² = 0.052; the relative model R² = 0.811. On held-out binaries, estimated
  and actual defect density correlated at Pearson 0.889 and Spearman 0.929.
  Fault-prone and not fault-prone binaries were told apart "with an accuracy of
  89.0 percent".
- **Limits the authors state.** All data from one (very large) system; version
  control records only check-in/check-out, so overlapping edits are invisible and
  a long check-out inflates "weeks of churn"; using all eight measures is "case
  study specific".
- **Evidence level.** Empirical (one industrial system).
- **What the lens tells a refactoring.** Code that changed a lot *relative to its
  size* before a release carries more defects after it. Rank a module's files by
  normalized churn, not by raw commit counts.

### Graves, Karr, Marron & Siy, IEEE TSE 2000 (supporting)

- **Citation.** Todd L. Graves, Alan F. Karr, J. S. Marron, Harvey Siy,
  "Predicting fault incidence using software change history", *IEEE Transactions
  on Software Engineering* 26(7):653–661, 2000. DOI
  [10.1109/32.859533](https://doi.org/10.1109/32.859533). Abstract only.
- **Finding.** On one very large, long-lived system: "process measures based on
  the change history are more useful in predicting fault rates than product
  metrics of the code: For instance, the number of times code has been changed is
  a better indication of how many faults it will contain than is its length." The
  best model weighs large, recent changes most. A module a year older than an
  otherwise similar one had roughly a third fewer faults.
- **Evidence level.** Empirical. This, not Nagappan & Ball, is the direct evidence
  that *change frequency* predicts faults. Moser, Pedrycz & Succi (ICSE 2008,
  DOI [10.1145/1368088.1368114](https://doi.org/10.1145/1368088.1368114), abstract
  only) found the same on Eclipse: "process metrics are more efficient defect
  predictors than code metrics".

### Kim, Zimmermann, Whitehead & Zeller, ICSE 2007 (fault history)

Added 2026-12-05.

- **Citation.** Sunghun Kim, Thomas Zimmermann, E. James Whitehead, Jr., Andreas
  Zeller, "Predicting Faults from Cached History", *29th International Conference
  on Software Engineering (ICSE '07)*, Minneapolis, 2007, pp. 489–498. DOI
  10.1109/ICSE.2007.66 as indexed; the DOI was not resolved. Full text read.
- **The claim.** "faults do not occur in isolation, but rather in bursts of
  several related faults." Four localities: changed-entity ("If an entity was
  changed recently, it will tend to introduce faults soon"), new-entity,
  temporal ("If an entity introduced a fault recently, it will tend to introduce
  other faults soon") and spatial ("nearby" entities, "in the sense of logical
  coupling", that is, changed together). The authors' explanation for temporal
  locality: programmers "make their changes based on a poor or incorrect
  understanding, thus injecting multiple faults".
- **Recent over cumulative.** Counting all past faults makes "sluggish
  predictors": "entities with few, but recent faults ... are more likely exposed
  to new faults than entities with many old faults."
- **Sample and method.** Seven open source projects (Apache HTTP 1.3,
  Subversion, PostgreSQL, Mozilla, JEdit, Columba, Eclipse; for Mozilla and
  Eclipse one module each), more than 200,000 revisions. Faults located through
  bug-introducing changes traced back from fixes, not through the fixes alone.
- **Findings.** A cache of 10% of the files held 73%–95% of later faults; at the
  level of functions and methods, 46%–72%.
- **Limits the authors state.** Possibly unrepresentative systems, chosen
  because their fixes could be identified from the change log (a selection
  bias); all open source; only a subset of faults found ("typically 40%-60% of
  those reported in bug tracking systems"); an entity's history is lost when it
  is renamed.
- **Evidence level.** Empirical.

### Ostrand, Weyuker & Bell, 2004 workshop paper and IEEE TSE 2005 (fault history)

Added 2026-12-05.

- **Citation.** Thomas J. Ostrand, Elaine J. Weyuker, Robert M. Bell,
  "Predicting the Location and Number of Faults in Large Software Systems", *IEEE
  Transactions on Software Engineering* 31(4):340–355, 2005: confirmed by the
  reference list of Kim et al. 2007 and by dblp's listing; **its text was not
  read**. Kim et al. report it selected 20% of files holding 71–93% of later
  faults. What was read is the authors' earlier paper on the same system, "Using
  Static Analysis to Determine Where to Focus Dynamic Testing Effort" (AT&T Labs
  – Research), hosted by the Workshop on Dynamic Analysis (WODA) 2004; its venue
  is printed nowhere in the text.
- **Sample and method (2004 paper).** An industrial inventory tracking system,
  twelve quarterly releases; 12,501 file-release observations; a negative
  binomial regression on the log of lines of code, whether the file is new,
  changed or unchanged, its age, "the square root of the number of faults in the
  previous release", program type and release. Predictions for each release used
  only the releases before it.
- **Findings (2004 paper).** The top 20% of files predicted held 71%–85% of a
  release's faults, 80% on average. On its own, the previous release's faults
  explained 26.3% of the dispersion, less than size (58.0%) or change status
  (45.5%). Changed files had about 2.90 times the faults of unchanged files with
  otherwise similar characteristics. "change history before the prior release
  was not needed in our models".
- **Evidence level.** Empirical, one industrial system.

### What the fault history tells a refactoring

Where faults were, more come, and recent ones say more than old ones. In a
module, the files of its recent `Fixes:` commits, and the files that change
together with them, are where a hotspot is most likely real. Prior faults
predict, but less than size and recent change, so they rank targets alongside
the change history, not instead of it. Both studies counted faults that had been
found and repaired. A known defect left in place, an accepted risk, marks the
same kind of place, a change made on an incomplete understanding, but no study
here measured that; reading it so is the method's own step, and an open question
(METHOD, "Open questions").

### Tornhill, *Your Code as a Crime Scene*

- **Citation.** Adam Tornhill, *Your Code as a Crime Scene: Use Forensic
  Techniques to Arrest Defects, Bottlenecks, and Bad Design in Your Programs*,
  Pragmatic Bookshelf. 1st edition March 2015, 218 pp., ISBN 9781680500387.
  2nd edition February 2024, 336 pp., ISBN 9798888650325. Publisher pages read;
  **the book's text was not read.**
- **The hotspot, in the author's words.** From his article "Software (r)Evolution
  – Part 1" (adamtornhill.com, 9 August 2016): "A hotspot is complicated code that
  you have to work with often." "We use the lines of code as a simple proxy for
  complexity." "We calculate the change frequency of each file by mining their
  version-control history." And: "Of course there's more to a true Hotspot than a
  high change-frequency." In those texts the hotspot is the overlap of the two
  dimensions (change frequency ranked, size as the complexity proxy), not a stated
  product formula. The 2nd edition's contents list "Intersect Complexity and
  Effort" and "Be Aware That Hotspots Reflect Probabilities".
- **His quantitative claim.** SREcon24 EMEA slides (2024): "Hotspots only make up
  2-4% of the total codebase, but attract 20-70% of all development activity", with
  change frequency as the "interest rate" on technical debt. These figures come
  from his tool's customer data and are not peer reviewed.
- **The peer-reviewed vendor study.** Adam Tornhill and Markus Borg, "Code Red:
  The Business Impact of Code Quality – A Quantitative Study of 39 Proprietary
  Production Codebases", *TechDebt 2022*, pp. 11–20, DOI
  [10.1145/3524843.3528091](https://doi.org/10.1145/3524843.3528091), arXiv
  [2203.04374](https://arxiv.org/abs/2203.04374). 39 proprietary codebases, 30,737
  files, quality measured with CodeScene's Code Health metric, Jira issues:
  "low quality code contains 15 times more defects than high quality code";
  resolving issues there "takes on average 124% more time"; "9 times longer
  maximum cycle times". The metric and the tool are the authors' product's.
- **Evidence level.** Partly empirical: a practitioner's method built on the
  change-history research, with vendor data.
- **What the lens tells a refactoring.** Spend refactoring where change
  concentrates and the code is hard; most code is "low-interest debt" and can be
  left alone. A hotspot is a probability, not a verdict: confirm it by reading.

---

## Lens 2: Code smells

### Fowler, *Refactoring* (origin of the catalogue)

- **Citation.** Martin Fowler, *Refactoring: Improving the Design of Existing
  Code*, Addison-Wesley. 1st edition 1999, ISBN 0-201-48567-2 (Java examples).
  2nd edition 19 November 2018 (© 2019), 448 pp., ISBN 978-0-13-475759-9,
  JavaScript examples, "with Kent Beck" (author's page). Chapter 3 is "Bad Smells
  in Code".
- **Claim.** The smells are heuristics that suggest a refactoring, not proofs. On
  his bliki ("CodeSmell", 9 February 2006): "A code smell is a surface indication
  that usually corresponds to a deeper problem in the system", the term was coined
  by Kent Beck while helping with the book, and "smells don't *always* indicate a
  problem".
- **Evidence level.** School of thought.
- **What the lens tells a refactoring.** Name the smell, then check that it points
  at a real problem before moving code.

### Khomh, Di Penta, Guéhéneuc & Antoniol, EMSE 2012

- **Citation.** Foutse Khomh, Massimiliano Di Penta, Yann-Gaël Guéhéneuc,
  Giuliano Antoniol, "An exploratory study of the impact of antipatterns on class
  change- and fault-proneness", *Empirical Software Engineering* 17(3):243–275,
  June 2012 (online 6 August 2011). DOI
  [10.1007/s10664-011-9171-y](https://doi.org/10.1007/s10664-011-9171-y).
  Closed access: **abstract only.**
- **Sample.** 13 antipatterns in 54 releases of ArgoUML, Eclipse, Mylyn and Rhino
  (Java).
- **Findings (abstract).** "in almost all releases of the four systems, classes
  participating in antipatterns are more change-and fault-prone than others";
  "size alone cannot explain the higher odds of classes with antipatterns to
  underwent a (fault-fixing) change than other classes"; "structural changes
  affect more classes with antipatterns than others". Effect sizes and the list
  of antipatterns are **unverified** (full text not read).
- **Evidence level.** Empirical, correlational, automatically detected smells
  (Palomba et al. list that as a limit of this study).

### Palomba, Bavota, Di Penta, Fasano, Oliveto & De Lucia, EMSE 2018

- **Citation.** Fabio Palomba, Gabriele Bavota, Massimiliano Di Penta, Fausto
  Fasano, Rocco Oliveto, Andrea De Lucia, "On the diffuseness and the impact on
  maintainability of code smells: a large scale empirical investigation",
  *Empirical Software Engineering* 23(3):1188–1221, 2018 (online 7 August 2017,
  open access). DOI [10.1007/s10664-017-9535-z](https://doi.org/10.1007/s10664-017-9535-z).
  Full text read.
- **Sample and method.** 395 releases of 30 Java open-source projects, 13 smell
  types, 17,350 manually validated instances; Mann-Whitney and Cliff's delta;
  SZZ to check whether a class was already smelly when a fault was introduced;
  logistic regression with size as a confounder.
- **Findings.**
  - Diffuseness: the most common smells are the size and complexity ones (Long
    Method, Spaghetti Code, to some extent Complex Class and God Class). Long
    Method was found in 331 of 395 releases.
  - Smelly classes changed more (median 32 vs 12 changes, large effect, d = 0.68)
    and had more fixed bugs (median 9 vs 3, medium effect, d = 0.41); more smells
    in one class, more changes.
  - **Removing a smell helped change-proneness but not fault-proneness**:
    "Removing code smells is beneficial most of the times for the code
    change-proneness. On the other side, we found no substantial differences
    between the fault-proneness of classes in the periods when they were affected
    by smells and when they were not". The authors read this as "the smell is not
    the direct cause of fault-proneness but rather a co-occurring phenomenon in
    some parts of the system that are intrinsically fault-prone".
  - Removal of seven smells gave a high change-proneness benefit: Inappropriate
    Intimacy, Long Method, Spaghetti Code, Speculative Generality, God Class,
    Complex Class, Refused Bequest. Others, per the authors, "less relevant from a
    practical perspective".
- **Limits they state.** "we cannot claim a direct cause-effect relation"; smelly
  classes may simply be the central, business-logic classes that change most.
- **Evidence level.** Empirical, the largest study of its kind at the time.

### Counter-evidence: Sjøberg, Yamashita, Anda, Mockus & Dybå, IEEE TSE 2013

- **Citation.** "Quantifying the Effect of Code Smells on Maintenance Effort",
  *IEEE Transactions on Software Engineering* 39(8):1144–1156, 2013. DOI
  [10.1109/TSE.2012.89](https://doi.org/10.1109/TSE.2012.89). **Abstract only**
  (via OpenAlex).
- **Finding.** Six professional developers, three maintenance tasks each, on four
  functionally equivalent Java systems, 298 files, effort timed per file: "None of
  the 12 investigated smells was significantly associated with increased effort
  after we adjusted for file size and the number of changes"; "File size and the
  number of changes explained almost all of the modeled variation in effort." They
  conclude that reducing code size and the number of changes "may be more
  beneficial than refactoring code smells".
- **Evidence level.** Empirical (controlled, small sample of developers).

### What the smell lens tells a refactoring

Smells mark where change and faults gather, and removing the size and complexity
smells lowers how often a class must change. They are not shown to cause faults,
and after size and change counts are accounted for they explain little effort. Use
a smell to locate and to name a move; justify the move by change history or by a
concrete difficulty, not by the smell alone.

---

## Lens 3: Deep modules and information hiding

### Parnas, CACM 1972

- **Citation.** D. L. Parnas, "On the Criteria To Be Used in Decomposing Systems
  into Modules", *Communications of the ACM* 15(12):1053–1058, December 1972. DOI
  [10.1145/361598.361623](https://doi.org/10.1145/361598.361623). Full text read.
- **Claim.** Two decompositions of a KWIC index program are compared: one module
  per processing step (the flowchart) and one module per hidden design decision.
  "We propose instead that one begins with a list of difficult design decisions or
  design decisions which are likely to change. Each module is then designed to hide
  such a decision from the others." Each module's "interface or definition was
  chosen to reveal as little as possible about its inner workings." Expected
  benefits: shorter development, "product flexibility", "comprehensibility". He
  also states the cost: the hiding decomposition, implemented naively as
  subroutines, "will be less efficient in most cases".
- **Evidence level.** School of thought: a design argument from one worked example.

### Ousterhout, *A Philosophy of Software Design*

- **Citation.** John K. Ousterhout, *A Philosophy of Software Design*, Yaknyam
  Press, Palo Alto. 1st edition 6 April 2018, ISBN 978-1-7321022-0-0. 2nd edition
  July 2021, ISBN 978-1-7321022-1-7. Per the author's page, the 2nd edition adds a
  chapter "Decide What Matters", reworks chapter 6 "General-Purpose Modules are
  Deeper", and adds comparisons with *Clean Code*. **The book's text was not
  read**; the chapter title "Modules Should Be Deep" (ch. 4) is corroborated only
  by secondary summaries.
- **Claim, in his own words** (from the exchange with Martin, below): the goal of
  design is "to make it easy to understand and modify the system", and complexity
  is mostly about information a developer must hold. "The best methods are those
  that provide a lot of functionality but have a very simple interface ... I call
  these methods 'deep'." Splitting further makes them "shallow": "The amount of
  functionality hidden behind each interface drops, while the interfaces often
  become more complex." Two methods are "entangled" (APOSD: "conjoined") "if, in
  order to understand how one of them works internally, you also need to read the
  code of the other."
- **Evidence level.** School of thought (from his design teaching and systems
  work; no data).
- **What the lens tells a refactoring.** Judge a module by the ratio of what it
  hides to what its interface costs. Merge pieces that cannot be understood apart;
  do not split a unit whose parts share their whole context; hide each decision
  likely to change in one place.

---

## Lens 4: Small units and readability

### Martin, *Clean Code*

- **Citation.** Robert C. Martin, *Clean Code: A Handbook of Agile Software
  Craftsmanship*, Prentice Hall, 2008, ISBN 978-0-13-235088-4. 2nd edition,
  Addison-Wesley, 30 September 2025 (Pearson), ISBN 978-0-13-539857-9; its
  contents list chapter 7 "Clean Functions" with "Small!", and an appendix "The
  Clean Code Debate". **The book's text was not read.**
- **Claim.** As quoted (with page numbers) by Ousterhout and not disputed by
  Martin: "The first rule of functions is that they should be small. The second
  rule of functions is that *they should be smaller than that*" (1st ed., p. 34);
  "Functions should hardly ever be 20 lines long"; blocks inside `if`/`while`
  "should be one line long". Martin's stopping rule, in his words: a method should
  do "One Thing"; "If I can *meaningfully* extract one method from another, then
  the original method did more than one thing." He disputes that the book sets
  numerical limits: the 2–4 line functions were an observation about the *Sparkle*
  applet, and the book's recommendations "are offered for consideration".
- **Evidence level.** School of thought.

### Muñoz Barón, Wyrich & Wagner, ESEM 2020

- **Citation.** Marvin Muñoz Barón, Marvin Wyrich, Stefan Wagner, "An Empirical
  Validation of Cognitive Complexity as a Measure of Source Code
  Understandability", *ESEM '20*, Bari, October 2020. DOI
  [10.1145/3382494.3410636](https://doi.org/10.1145/3382494.3410636), arXiv
  [2007.12520](https://arxiv.org/abs/2007.12520). Full text read.
- **What it is.** A validation of one metric, SonarSource's Cognitive Complexity
  (it scores control flow and nesting), not a study of function length or of
  splitting functions.
- **Method and sample.** Systematic literature search; data from 10 earlier
  comprehension studies, 427 code snippets, about 24,000 human evaluations;
  random-effects meta-analysis of correlations.
- **Findings.** Correlation with time to understand: 0.54 (9 studies, 327
  snippets). With subjective difficulty ratings: −0.29. With a time-and-correctness
  composite: 0.40. With correctness alone: −0.13, "mixed". With fMRI measures: none
  (1 study, 12 snippets). Their conclusion: "the first validated and solely
  code-based metric that is able to reflect at least some aspects of code
  understandability".
- **Limits they state.** Almost all snippets had low Cognitive Complexity; only two
  studies had snippets above 15 (SonarQube's default threshold), so "we have little
  information about how well the metric works for higher values ... and accordingly
  no recommendation for a meaningful threshold."
- **Evidence level.** Empirical, about a metric.

### Lavazza, Abualkishik, Liu & Morasca, JSS 2023 (qualifying)

- **Citation.** "An empirical evaluation of the 'Cognitive Complexity' measure as a
  predictor of code understandability", *Journal of Systems and Software* 197,
  111561, 2023. DOI [10.1016/j.jss.2022.111561](https://doi.org/10.1016/j.jss.2022.111561).
  **Preprint abstract only** (OSF, DOI 10.31219/osf.io/2mbwe).
- **Finding.** Reusing earlier studies' data: Cognitive Complexity "appears to be
  correlated to code understandability approximately as much as traditional
  measures", and prediction models using it perform "extremely close" to models
  using only traditional measures such as LOC and McCabe's.
- **Evidence level.** Empirical.

### What the readability lens tells a refactoring

Reduce nesting and tangled control flow inside a unit; that is what the validated
metric tracks, and it tracks time to understand, not correctness. Neither study
measured whether splitting a function into smaller ones makes the whole easier to
understand, so the "small functions" rule rests on Martin's practice alone.

---

## Lens 5: Coupling and economics

### Beck, *Tidy First?*

- **Citation.** Kent Beck, *Tidy First? A Personal Exercise in Empirical Software
  Design*, O'Reilly Media, October 2023, ISBN 978-1-098-15124-9. Part I
  "Tidyings" (ch. 1–15, from Guard Clauses, Dead Code, Normalize Symmetries);
  Part II "Managing" (16 Separate Tidying, 17 Chaining, 18 Batch Sizes, 19 Rhythm,
  20 Getting Untangled, 21 First, After, Later, Never); Part III "Theory" (ending
  30 Constantine's Equivalence, 31 Coupling Versus Decoupling, 32 Cohesion, 33
  Conclusion). Contents taken from the publisher's pages as indexed; chapters
  22–29 **unverified**. **The book's text was not read**; the claims below are from
  Beck's own newsletter posts of the same material.
- **Claims.**
  - Constantine's Equivalence (newsletter, 15 August 2022): "cost(software) ~=
    cost(change)", "the cost of software is approximately equal to the cost of
    changing it", after Yourdon and Constantine. Extended (newsletter, 21 July
    2025): "cost(software) ≈ cost(change) ≈ cost(big changes) ≈ coupling".
  - The questions to ask of a tidying (newsletter "Conclusion", 21 November 2022):
    "Will tidying make it so I need to change fewer elements?" (coupling); "Will
    tidying make it so the elements I need to change are in a smaller, more
    concentrated scope?" (cohesion); does it make costs smaller, later or less
    likely, and revenue larger, sooner or more likely.
  - When to tidy (his LinkedIn post "First, After, Later, Never", 2022, read only
    through a search-engine snippet, so **wording unverified**): never, when the
    code will not change again and there is nothing to learn; later, for a big
    batch with no immediate payoff; after, when waiting would cost more; first,
    when it pays off immediately in comprehension or cheaper behaviour changes and
    you know what to tidy and how.
  - Tidyings go in commits of their own, separate from behaviour changes (chapter
    16's title; the text not read).
- **Evidence level.** School of thought. The subtitle's "Empirical" means
  experimental in practice, not a study.
- **What the lens tells a refactoring.** Restructure where it reduces the number or
  spread of elements the *next* change must touch, and only when that pays before
  or soon after the change; keep structure changes small, reversible and separate.

### Metz, "The Wrong Abstraction"

- **Citation.** Sandi Metz, "The Wrong Abstraction", sandimetz.com, 20 January
  2016 (first in her Chainline newsletter; the line comes from her RailsConf 2014
  talk "All the Little Things"). Full text read.
- **Claim.** "duplication is far cheaper than the wrong abstraction"; "prefer
  duplication over the wrong abstraction". The pattern: an extracted abstraction
  meets a requirement it "almost" fits, gains a parameter and a conditional, then
  another, until it is incomprehensible; sunk cost keeps it alive. The signal: "If
  you find yourself passing parameters and adding conditional paths through shared
  code, the abstraction is incorrect." The remedy: "the fastest way forward is
  back": "Re-introduce duplication by inlining the abstracted code back into every
  caller", delete what each caller does not use, then re-extract.
- **Evidence level.** School of thought (no data cited).
- **What the lens tells a refactoring.** Do not merge code merely because it looks
  alike; when shared code grows flags and branches per caller, inline it and
  re-extract.

---

## Lens 6: Safety

### Feathers, *Working Effectively with Legacy Code*

- **Citation.** Michael C. Feathers, *Working Effectively with Legacy Code*,
  Prentice Hall (Robert C. Martin Series), 22 September 2004 (© 2005), 464 pp.,
  ISBN 978-0-13-117705-5. Read: the publisher's sample chapters 1 and 4.
- **Claims verified in the sample chapters.** "A seam is a place where you can
  alter behavior in your program without editing in that place." "Every seam has
  an enabling point, a place where you can make the decision to use one behavior
  or another." "The act of improving design without changing its behavior is
  called refactoring."
- **Not read.** The definition of legacy code as code without tests, the
  characterization test (a test that records what the code currently does, so a
  change that alters it is noticed), and the legacy code change algorithm are well
  documented in secondary sources but their wording is **unverified** here.
- **Evidence level.** School of thought (techniques from practice).

### Ellnestam & Brolund, *The Mikado Method*

- **Citation.** Ola Ellnestam and Daniel Brolund, *The Mikado Method*, Manning,
  March 2014, 240 pp., ISBN 9781617291210. Read: the publisher's page and the
  authors' article "What is the Mikado Method?", *Methods & Tools*, Fall 2013,
  based on chapter 1.
- **Claim.** A goal, experiments, a graph of prerequisites, and undo: "In the
  Mikado method, you'll always visualize your prerequisites, and then undo your
  breaking changes." It aims to change code "without ever having a broken codebase
  during the process", and "the code needs to be in a known working state when the
  experiments start."
- **Evidence level.** School of thought.

### Bavota, De Carluccio, De Lucia, Di Penta, Oliveto & Strollo, SCAM 2012

- **Citation.** "When Does a Refactoring Induce Bugs? An Empirical Study", *12th
  IEEE International Working Conference on Source Code Analysis and Manipulation
  (SCAM 2012)*, pp. 104–113. DOI [10.1109/SCAM.2012.20](https://doi.org/10.1109/SCAM.2012.20).
  Full text read (author's copy).
- **Sample and method.** Apache Ant, ArgoUML, Xerces-J (Java), 63 releases;
  Ref-Finder detected 15,008 refactorings, 12,922 confirmed by hand, 52 kinds; SZZ
  to link them to later bug fixes.
- **Findings.** 1,616 of 10,969 refactored classes (15%) were later subject to a
  bug fix; median per refactoring kind 13%. "refactorings involving hierarchies
  (e.g., pull up method), tend to induce faults very frequently": Pull Up Method
  and Extract Subclass about 40%. Pull Up Method's bugs land in the source classes:
  "often the method pulled-up in the superclass is slightly modified to meet the
  needs of all the subclasses, resulting sometimes in wrong behavior in the
  subclasses." Move Field and Move Method bugs land more in the target class.
- **Limits they state.** "Inducing" means a refactoring last touched a line a fix
  later changed; it "does not necessarily mean a causation"; release-level
  detection; three systems, two from Apache.
- **Replication.** Di Penta, Bavota & Zampetti, "On the relationship between
  refactoring actions and bugs: a differentiated replication", *ESEC/FSE 2020*,
  pp. 556–567, DOI [10.1145/3368089.3409695](https://doi.org/10.1145/3368089.3409695)
  (abstract only): 103 systems, commit-level detection; the quantitative results
  "confirm the findings of the replicated study, while the qualitative analysis
  partially demystifies the role played by refactoring actions in the bug
  introduction."
- **Later evidence.** Ferreira et al., "Assessing the Bug-Proneness of Refactored
  Code: A Longitudinal Multi-Project Study", *EASE 2025*, pp. 79–90, DOI
  [10.1145/3756681.3756948](https://doi.org/10.1145/3756681.3756948) (abstract
  only): 12 projects, 27,450 refactorings; refactored code is less bug-prone than
  non-refactored code overall, but refactorings mixed with other changes in the
  same commit ("floss refactorings") "are often bug-prone".
- **Evidence level.** Empirical.

### Kim, Zimmermann & Nagappan, FSE 2012 and IEEE TSE 2014

- **Citations.** Miryung Kim, Thomas Zimmermann, Nachiappan Nagappan, "A field
  study of refactoring challenges and benefits", *FSE 2012*, pp. 1–11,
  DOI [10.1145/2393596.2393655](https://doi.org/10.1145/2393596.2393655). Journal
  version: "An Empirical Study of Refactoring Challenges and Benefits at
  Microsoft", *IEEE TSE* 40(7):633–649, July 2014, DOI
  [10.1109/TSE.2014.2318734](https://doi.org/10.1109/TSE.2014.2318734). Both read
  (authors' copies).
- **Method.** Survey sent to 1,290 Microsoft engineers whose commits mentioned
  "refactor*", 328 answered; interviews with six members of a Windows refactoring
  team; Windows 7 version history.
- **Findings.**
  - 46% of developers did not mention behaviour preservation in their definition
    of refactoring; 71% see refactorings as part of larger efforts.
  - 77% see a risk of "subtle bugs and functionality regression"; others name
    merge conflicts, review difficulty and over-engineering ("you may create an
    unnecessary architecture that is not needed by any feature").
  - FSE 2012: the most refactored binaries reduced inter-module dependencies and
    "reduced the number of post-release defects 12.2% more than other modified
    binaries". **TSE 2014 revises this** with a better measure (preferential
    refactoring) and regression: the top 5% of modules reduced dependencies
    (factor 0.85 against 1.10 for the rest) but "decrease post-release defects by
    7% less than the rest, indicating that defect reduction cannot be contributed
    to the refactoring changes alone"; they also grew in size more.
  - Refactoring was applied preferentially to modules with low churn and higher
    test coverage.
- **Limits they state.** Correlation, not causation; one organization.
- **Evidence level.** Empirical.

### What the safety lens tells a refactoring

Refactoring is a change and carries a change's risk, more so for moves across a
class hierarchy and for refactorings mixed with behaviour changes. Get the code
under tests that record its current behaviour first, move in steps that each leave
it working, undo a step that breaks, and keep each move in its own commit. Do not
promise fewer defects from refactoring: the best industrial evidence shows reduced
coupling, not a defect reduction attributable to refactoring.

---

## Conflicts between lenses

### C1. Deep modules (Ousterhout) against small functions (Martin)

- **Positions.** Martin: functions should be small and do "One Thing"; when in
  doubt, decompose. Ousterhout: decomposition past a point produces shallow,
  entangled methods that are harder to read than the original.
- **The published exchange.** John Ousterhout and Robert C. Martin, "A Philosophy
  of Software Design vs Clean Code", GitHub repository
  [johnousterhout/aposd-vs-clean-code](https://github.com/johnousterhout/aposd-vs-clean-code),
  "the result of a series of discussions ... held between ... September 2024 and
  February 2025"; repository created 4 September 2024, last commit 15 April 2025;
  followed by a Book Overflow podcast episode linked from it. Topics: method
  length, comments, rewrites of Martin's `PrimeGenerator`, test-driven
  development. Martin says he integrated "this entire document" into the 2nd
  edition of *Clean Code* (2025).
- **Agreed** (method length summary, accepted by Martin as "a fair assessment"):
  modular design is good; over-decomposition is possible, and *Clean Code* 1st ed.
  "doesn't provide much guidance on how to recognize" it; the method-level
  decomposition of `PrimeGenerator` is problematic.
- **Disagreed.** How far to decompose; whether the One Thing rule has
  "guardrails" (Ousterhout: "anything can be named"); whether entanglement is
  outweighed by decomposition's benefits; whether method ordering compensates.
  Martin: "if I must err, I'd rather err on the side of decomposition ... They can
  always be inlined if we judge them to have gone too far." His closing line: "We
  both value decomposition, and we both avoid entanglement; but we disagree on the
  relative weighting of those two values."
- **Further disagreements in the same exchange.** Comments ("we struggled to find
  areas of agreement"; Ousterhout would write "5-10x more lines of comments";
  both agree implementation comments are needed only where code is non-obvious).
  TDD: both agree unit tests are essential; Ousterhout believes TDD "discourages
  good design", Martin does not; Ousterhout pleads "guilty as charged" to
  "inaccurately describing TDD" in the book and says the next revision will fix it.
- **Evidence.** Neither side cites data; both argue from examples. The empirical
  readability work (lens 4) measures nesting and control flow inside a snippet, not
  the effect of splitting, and Sjøberg et al. found file size explains effort but
  did not test method splitting. No study was found that settles this.
- **Suggested resolution for a decision record.** Split when the extracted unit can
  be understood and used through its interface without reading its body (it is
  deep); merge when two units cannot be understood apart (they are entangled).
  Record which test the split passes.

### C2. DRY (Hunt & Thomas) against the wrong abstraction (Metz)

- **Positions.** Hunt & Thomas, *The Pragmatic Programmer*, Addison-Wesley, 20
  October 1999 (© 2000), ISBN 0-201-61622-X: "Every piece of knowledge must have a
  single, unambiguous, authoritative representation within a system." Metz:
  "prefer duplication over the wrong abstraction".
- **The authors narrowed DRY themselves.** *The Pragmatic Programmer, 20th
  Anniversary Edition*, Addison-Wesley, September 2019, ISBN 978-0-13-595705-9,
  Topic 9 (publisher's free excerpt): "In the first edition of this book we did a
  poor job of explaining just what we meant by Don't Repeat Yourself." "DRY is
  about the duplication of knowledge, of intent." Under the heading "Not All Code
  Duplication is Knowledge Duplication", two identical validation functions for
  age and quantity: "The code is the same, but the knowledge they represent is
  different ... That's a coincidence, not a duplication." Dave Thomas said the same
  in 2003 (Artima interview with Bill Venners, 10 March 2003): "Most people take
  DRY to mean you shouldn't duplicate code".
- **Evidence.** Bavota et al. 2012 (lens 6) is the closest data: Pull Up Method,
  the refactoring that removes duplicated subclass methods, induced fixes in about
  40% of cases, often because the shared method was "slightly modified to meet the
  needs of all the subclasses". That is Metz's failure in miniature. No study was
  found that measures the cost of leaving knowledge duplicated.
- **Debate.** The "Rule of Three" (attributed to Don Roberts in Fowler's
  *Refactoring*: refactor on the third similar occurrence) is often cited between
  the two; its wording is known only from secondary sources here (**unverified**).
- **Suggested resolution for a decision record.** The two do not conflict once DRY
  is read as its authors now state it: merge only what is one piece of knowledge
  (it must change together, for the same reason); leave alike-looking code that
  encodes different knowledge apart; when shared code grows per-caller parameters
  and branches, inline it. METHOD rule 6's move "one source per concept" should be
  read as "one source per piece of knowledge".

### C3. YAGNI against ports and interfaces for replaceability

- **YAGNI, primary sources.** Ron Jeffries, "You're NOT gonna need it!",
  ronjeffries.com (dated 4 April 1998): "Always implement things when you
  actually need them, never when you just foresee that you need them." Martin
  Fowler, "Yagni", bliki, 26 May 2015: the phrase comes from Kent Beck and Chet
  Hendrickson on the C3 project; "Yagni only applies to capabilities built into the
  software to support a presumptive feature", "it does not apply to effort to make
  the software easier to modify", and "Yagni requires (and enables) malleable
  code." Hunt & Thomas 2019, Topic 27 "Don't Outrun Your Headlights": "Instead of
  wasting effort designing for a uncertain future, you can always fall back on
  designing your code to be replaceable" (Tip 42 "Take Small Steps. Always", Tip 43
  "Avoid Fortune-telling").
- **Ports, primary source.** Alistair Cockburn, "Hexagonal Architecture" (Ports &
  Adapters), HaT Technical Report 2005.02, dated 2005-09-04, v0.9. Intent: "Allow
  an application to equally be driven by users, programs, automated test or batch
  scripts, and to be developed and tested in isolation from its eventual run-time
  devices and databases." Motivation: business logic leaking into the UI, and
  logic tied to a database that may be down or replaced. "The ultimate benefit of a
  ports and adapters implementation is the ability to run the application in a
  fully isolated mode." On how many ports: "largely a matter of taste"; he favours
  "two, three or four".
- **Where they truly conflict.** Only for a port justified by a *future* vendor or
  provider that nobody needs yet. Cockburn's own justification is present-tense
  (tests, running without the UI or database); Fowler excludes
  modifiability work from YAGNI; Kim et al.'s developers name over-engineering as a
  refactoring risk. Ousterhout's 2nd-edition chapter "General-Purpose Modules are
  Deeper" pulls the other way (its argument was not read here).
- **Evidence.** None either way; all sources are practitioner opinion.
- **Suggested resolution for a decision record.** A port earns its place by a need
  that exists now: a test that must replace the dependency, a second adapter that
  exists, a boundary a rule (such as a layering or security rule) requires. A port
  for an imagined second implementation is a presumptive feature; record it as
  such, with the cost of adding it later.

### C4. Smells everywhere against change history

- **Positions.** The smell lens flags every instance; the change-history lens
  (Tornhill) and Beck ("tidy never" when the code will not change again) say leave
  stable code alone, however smelly.
- **Evidence.** Palomba et al.: removing smells lowers change-proneness, which only
  pays where change happens, and does not lower fault-proneness. Sjøberg et al.:
  smells explain no effort once size and the number of changes are known. Graves
  et al. and Nagappan & Ball: change history predicts faults better than code
  attributes.
- **Suggested resolution.** Rank by change history first; refactor a smell inside a
  hotspot, record a smell in stable code and leave it.

### C5. Hotspots are where refactoring pays most and risks most

- **Positions.** The hotspot lens sends refactoring to the code that changes most;
  the safety lens warns that refactoring is itself change.
- **Evidence.** Churn relative to size predicts defects (Nagappan & Ball); Kim et
  al. cite exactly this as why "some question the benefit of refactoring", and
  found that Windows refactoring went preferentially to modules with *low* churn
  and higher test coverage. Bavota et al. and Ferreira et al.: some refactorings,
  and refactorings mixed with other changes, induce bugs.
- **Suggested resolution.** In a hotspot, characterization tests come before the
  first move, moves are one per commit and kept apart from behaviour changes, and
  hierarchy moves (pull up, extract subclass) get extra review.

### C6. Splitting large files against keeping depth

- **Positions.** METHOD rule 6 splits large files along responsibilities; Sjøberg
  et al. tie effort to file size. Ousterhout warns that splitting can produce
  shallow pieces that must be read together.
- **Suggested resolution.** As C1: split along a hidden decision (Parnas), so each
  part can be read alone; a split that forces readers to open both parts is
  recorded as rejected.

---

## Corrections

Citations from the brief that were wrong or incomplete, and what is right:

1. **Nagappan & Ball 2005 as the hotspot source.** The bibliographic details are
   right. What it shows is not change frequency or hotspots: it shows that churn
   *relative* to size, file count and time predicts post-release defect density
   (R² 0.81), while absolute churn measures, the number of changes among them,
   predict poorly (R² 0.05). The direct evidence that the number of changes
   predicts faults is Graves et al. 2000 (and Moser et al. 2008).
2. **Tornhill's "hotspot = change frequency × complexity".** In the primary texts
   read (his 2016 article, his 2024 slides) a hotspot is the overlap of change
   frequency and complexity, with lines of code as the complexity proxy; no product
   formula is stated. The book itself was not read. Editions: 1st March 2015, 2nd
   February 2024. Its quantitative claims are vendor data, not peer reviewed; the
   peer-reviewed study is Tornhill & Borg, TechDebt 2022.
3. **Fowler as the origin of the smells.** The catalogue is Fowler's (*Refactoring*,
   1999; 2nd ed. 2018), but the term "code smell" was coined by Kent Beck, by
   Fowler's own account; chapter 3 of the book is the smells chapter.
4. **Palomba et al. 2018: what it shows.** Correct citation (online 2017, issue
   2018). Beyond "smelly classes are more change- and fault-prone", its key finding
   for refactoring is that removing a smell reduced change-proneness but not
   fault-proneness, so the smell is not shown to cause faults.
5. **Khomh et al. 2012.** Correct (online 2011, issue June 2012). It studies
   "antipatterns", a term that covers several of Fowler's smells. Only the abstract
   is open.
6. **Muñoz Barón, Wyrich & Wagner 2020: what it shows.** Correct citation. It
   validates the Cognitive Complexity metric (nesting and control flow) against
   human comprehension data; it is not evidence for small functions or for
   splitting. Its strongest result is the correlation with time to understand
   (0.54), not with correctness. A 2023 study (Lavazza et al., JSS) found the metric
   no better than LOC or McCabe's.
7. **Kim, Zimmermann & Nagappan.** Both citations are right: FSE 2012, and the TSE
   2014 version "An Empirical Study of Refactoring Challenges and Benefits at
   Microsoft", 40(7):633–649. The FSE paper's defect benefit (12.2% more reduction)
   is revised in the TSE version: refactored modules reduced defects 7% *less* than
   the rest, and the reduction "cannot be contributed to the refactoring changes
   alone". Cite the 2014 version for the defect question.
8. **Clean Code and A Philosophy of Software Design: editions.** Not wrong, but
   name the edition: *Clean Code* 1st ed. 2008 (Prentice Hall), 2nd ed. 2025
   (Addison-Wesley), which includes the debate with Ousterhout; *A Philosophy of
   Software Design* 1st ed. 2018, 2nd ed. 2021 (Yaknyam Press).
9. **The Ousterhout–Martin exchange.** Confirmed as remembered: a GitHub repository
   by Ousterhout, discussions September 2024 to February 2025, last updated April
   2025.

Correct as given: Parnas 1972; Beck 2023; Metz 2016 (the line itself dates from
her RailsConf 2014 talk); Feathers 2004 (© 2005); Ellnestam & Brolund 2014; Bavota
et al., SCAM 2012; Hunt & Thomas 1999 (the 2019 edition narrows DRY).

## Unverified

- *Clean Code*: the quotes are as Ousterhout gives them, with page numbers, in the
  exchange; Martin did not dispute the wording, but the book was not read.
- *A Philosophy of Software Design*: the book was not read; chapter titles 4 and 5
  come from secondary summaries, chapter 6's from the author's page. The "somewhat
  general-purpose" argument of chapter 6 was not read.
- *Your Code as a Crime Scene*: the book's own hotspot definition was not read.
- *Tidy First?*: the book was not read; the tidy first/after/later/never conditions
  come from a search-engine snippet of Beck's LinkedIn post; chapter titles 22–29
  are unknown. The line "make the change easy, then make the easy change" (Beck,
  2012) was not checked.
- *Working Effectively with Legacy Code*: only chapters 1 and 4 were read; the
  definitions of legacy code and of characterization tests, and the change
  algorithm, are unverified in his wording.
- Khomh et al. 2012, Sjøberg et al. 2013, Graves et al. 2000, Moser et al. 2008,
  Lavazza et al. 2023, Di Penta et al. 2020, Ferreira et al. 2025: abstracts only;
  any number not quoted above from those abstracts is unverified.
- The Rule of Three's wording in *Refactoring*: secondary sources only.
- Ostrand, Weyuker & Bell, IEEE TSE 2005: not read; its content is known through
  the 2004 paper on the same system and the summary in Kim et al. 2007. Its DOI
  was not checked.
- Cockburn & Garrido de Paz, *Hexagonal Architecture Explained* (2024): not checked.

## Sources

Lens 1

- Nagappan, N., Ball, T. (2005). Use of relative code churn measures to predict system defect density. ICSE 2005, 284–292. <https://doi.org/10.1145/1062455.1062514>; Microsoft Research page <https://www.microsoft.com/en-us/research/?p=151819>
- Graves, T. L., Karr, A. F., Marron, J. S., Siy, H. (2000). Predicting fault incidence using software change history. IEEE TSE 26(7), 653–661. <https://doi.org/10.1109/32.859533>
- Moser, R., Pedrycz, W., Succi, G. (2008). A comparative analysis of the efficiency of change metrics and static code attributes for defect prediction. ICSE 2008, 181–190. <https://doi.org/10.1145/1368088.1368114>
- Kim, S., Zimmermann, T., Whitehead, E. J., Jr., Zeller, A. (2007). Predicting Faults from Cached History. ICSE 2007, 489–498. DOI 10.1109/ICSE.2007.66; <https://www.st.cs.uni-saarland.de/edu/softmine2007/Papers/kim-icse-2007.pdf>
- Ostrand, T. J., Weyuker, E. J., Bell, R. M. (2005). Predicting the Location and Number of Faults in Large Software Systems. IEEE TSE 31(4), 340–355.
- Ostrand, T. J., Weyuker, E. J., Bell, R. M. (2004). Using Static Analysis to Determine Where to Focus Dynamic Testing Effort. Workshop on Dynamic Analysis (WODA 2004). <https://www.cs.virginia.edu/woda/papers/ostrand.pdf>
- Tornhill, A. (2015). Your Code as a Crime Scene. Pragmatic Bookshelf. <https://pragprog.com/titles/atcrime/your-code-as-a-crime-scene/>
- Tornhill, A. (2024). Your Code as a Crime Scene, Second Edition. Pragmatic Bookshelf. <https://pragprog.com/titles/atcrime2/your-code-as-a-crime-scene-second-edition/>
- Tornhill, A. (2016). Software (r)Evolution – Part 1: Predict Maintenance Problems in Large Codebases. <https://adamtornhill.com/articles/software-revolution/part1/index.html>
- Tornhill, A. (2024). SREcon24 EMEA slides. <https://www.usenix.org/system/files/srecon24emea_slides-tornhill.pdf>
- Tornhill, A., Borg, M. (2022). Code Red: The Business Impact of Code Quality. TechDebt 2022, 11–20. <https://doi.org/10.1145/3524843.3528091>; <https://arxiv.org/abs/2203.04374>

Lens 2

- Fowler, M. (1999; 2nd ed. 2018). Refactoring: Improving the Design of Existing Code. Addison-Wesley. <https://martinfowler.com/books/refactoring.html>; <https://www.informit.com/store/refactoring-improving-the-design-of-existing-code-9780134757599>
- Fowler, M. (2006). CodeSmell. <https://martinfowler.com/bliki/CodeSmell.html>
- Khomh, F., Di Penta, M., Guéhéneuc, Y.-G., Antoniol, G. (2012). An exploratory study of the impact of antipatterns on class change- and fault-proneness. EMSE 17(3), 243–275. <https://doi.org/10.1007/s10664-011-9171-y>
- Palomba, F., Bavota, G., Di Penta, M., Fasano, F., Oliveto, R., De Lucia, A. (2018). On the diffuseness and the impact on maintainability of code smells: a large scale empirical investigation. EMSE 23(3), 1188–1221. <https://doi.org/10.1007/s10664-017-9535-z>
- Sjøberg, D. I. K., Yamashita, A., Anda, B. C. D., Mockus, A., Dybå, T. (2013). Quantifying the Effect of Code Smells on Maintenance Effort. IEEE TSE 39(8), 1144–1156. <https://doi.org/10.1109/TSE.2012.89>

Lens 3

- Parnas, D. L. (1972). On the Criteria To Be Used in Decomposing Systems into Modules. CACM 15(12), 1053–1058. <https://doi.org/10.1145/361598.361623>
- Ousterhout, J. K. (2018; 2nd ed. 2021). A Philosophy of Software Design. Yaknyam Press. <https://web.stanford.edu/~ouster/cgi-bin/book.php>

Lens 4

- Martin, R. C. (2008). Clean Code: A Handbook of Agile Software Craftsmanship. Prentice Hall. ISBN 978-0-13-235088-4.
- Martin, R. C. (2025). Clean Code, 2nd edition. Addison-Wesley. <https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398548>
- Muñoz Barón, M., Wyrich, M., Wagner, S. (2020). An Empirical Validation of Cognitive Complexity as a Measure of Source Code Understandability. ESEM 2020. <https://doi.org/10.1145/3382494.3410636>; <https://arxiv.org/abs/2007.12520>
- Lavazza, L., Abualkishik, A. Z., Liu, G., Morasca, S. (2023). An empirical evaluation of the "Cognitive Complexity" measure as a predictor of code understandability. JSS 197, 111561. <https://doi.org/10.1016/j.jss.2022.111561>; preprint <https://doi.org/10.31219/osf.io/2mbwe>

Lens 5

- Beck, K. (2023). Tidy First? A Personal Exercise in Empirical Software Design. O'Reilly. ISBN 978-1-098-15124-9. <https://www.oreilly.com/library/view/tidy-first/9781098151232/>
- Beck, K. (2022). Constantine's Equivalence. <https://newsletter.kentbeck.com/p/constantines-equivalence>
- Beck, K. (2022). First, After, Later, Never. <https://newsletter.kentbeck.com/p/first-after-later-never>
- Beck, K. (2022). Conclusion. <https://newsletter.kentbeck.com/p/conclusion>
- Beck, K. (2025). Theory. <https://newsletter.kentbeck.com/p/theory>
- Metz, S. (2016). The Wrong Abstraction. <https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction>

Lens 6

- Feathers, M. C. (2004). Working Effectively with Legacy Code. Prentice Hall. <https://www.informit.com/store/working-effectively-with-legacy-code-9780131177055>; sample chapter 4 <https://www.informit.com/content/images/0131177052/samplechapter/0131177052_ch04.pdf>
- Ellnestam, O., Brolund, D. (2014). The Mikado Method. Manning. <https://www.manning.com/books/the-mikado-method>
- Ellnestam, O., Brolund, D. (2013). What is the Mikado Method? Methods & Tools, Fall 2013. <https://www.methodsandtools.com/archive/mikado.php>
- Bavota, G., De Carluccio, B., De Lucia, A., Di Penta, M., Oliveto, R., Strollo, O. (2012). When Does a Refactoring Induce Bugs? An Empirical Study. SCAM 2012, 104–113. <https://doi.org/10.1109/SCAM.2012.20>; author's copy <https://people.lu.usi.ch/bavotg/papers/scam2012.pdf>
- Di Penta, M., Bavota, G., Zampetti, F. (2020). On the relationship between refactoring actions and bugs: a differentiated replication. ESEC/FSE 2020, 556–567. <https://doi.org/10.1145/3368089.3409695>; <https://arxiv.org/abs/2009.11685>
- Ferreira, I., Arkoh, L., Uchôa, A., Bibiano, A. C., Garcia, A., Assunção, W. K. G. (2025). Assessing the Bug-Proneness of Refactored Code: A Longitudinal Multi-Project Study. EASE 2025, 79–90. <https://doi.org/10.1145/3756681.3756948>; <https://arxiv.org/abs/2505.08005>
- Kim, M., Zimmermann, T., Nagappan, N. (2012). A field study of refactoring challenges and benefits. FSE 2012. <https://doi.org/10.1145/2393596.2393655>; <https://thomas-zimmermann.com/publications/files/kim-fse-2012.pdf>
- Kim, M., Zimmermann, T., Nagappan, N. (2014). An Empirical Study of Refactoring Challenges and Benefits at Microsoft. IEEE TSE 40(7), 633–649. <https://doi.org/10.1109/TSE.2014.2318734>; <https://thomas-zimmermann.com/publications/files/kim-tse-2014.pdf>

Conflicts

- Ousterhout, J., Martin, R. C. (2024–2025). A Philosophy of Software Design vs Clean Code. <https://github.com/johnousterhout/aposd-vs-clean-code>
- Hunt, A., Thomas, D. (1999). The Pragmatic Programmer: From Journeyman to Master. Addison-Wesley. <https://www.informit.com/store/pragmatic-programmer-from-journeyman-to-master-9780201616224>
- Thomas, D., Hunt, A. (2019). The Pragmatic Programmer, 20th Anniversary Edition. Addison-Wesley. <https://pragprog.com/titles/tpp20/the-pragmatic-programmer-20th-anniversary-edition/>; DRY excerpt <https://media.pragprog.com/titles/tpp20/dry.pdf>; "Don't Outrun Your Headlights" excerpt <https://media.pragprog.com/titles/tpp20/dont-outrun-your-headlights.pdf>
- Venners, B. (2003). Orthogonality and the DRY Principle: A Conversation with Andy Hunt and Dave Thomas. <https://www.artima.com/articles/orthogonality-and-the-dry-principle>
- Jeffries, R. (1998). You're NOT gonna need it! <https://ronjeffries.com/xprog/articles/practices/pracnotneed/>
- Fowler, M. (2015). Yagni. <https://martinfowler.com/bliki/Yagni.html>
- Cockburn, A. (2005). Hexagonal Architecture (Ports & Adapters). <https://alistair.cockburn.us/hexagonal-architecture/>
