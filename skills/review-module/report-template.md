# <Module name> (module <id>): review of <YYYY-MM-DD>

Scope: the module as the map cuts it, with `modules.mjs <id>` listing its files:
<its main folders and entry points>. <The neighbouring modules that own what it
calls, and what each owns.>

Method: the code at `<commit>`, read <file by file / from the entry points>.
<Which earlier reports were checked.> <What was run, and what was only read.>

## Earlier findings, checked

| ID | Holds at `<commit>` | What became of it |
| --- | --- | --- |
| M<id>-01 | <Yes / No / In part, and why> | <Repaired in `<commit>` / still open / accepted, with what would reopen it> |

## Found in this review

| ID | Priority | Finding |
| --- | --- | --- |
| M<id>-02 | P2 | <One sentence.> |

### M<id>-02 · P2 · <short title>

- **Evidence**: `<file>:<line>` at `<commit>`.
- **Trigger and impact**: <what produces it, and who sees what>. <Read from the
  source, not reproduced / reproduced with ...>
- **Proposed change**: <the change>.
- **Acceptance cases**: <the cases that fail today>.

## Checked and left as they are

- <What was looked at and holds, in a line each, so the next review does not
  look again without reason.>

## Refactoring proposals

- <Kept apart from the defects: what would make the module easier to change, and
  why.>

## Questions for the developer

- <Product questions the review raised: not defects.>
