# Mapping a project into functional modules

For a project with no map of its own (METHOD rule 4). The result is a draft
configuration, with the fields `${CLAUDE_PLUGIN_ROOT}/docs/configuration.md`
describes, that the lead approves before anything is reviewed.

## What a module is

A capability a person, or another system, uses, followed through every layer it
touches: the page, the route, the use case, the storage, the background work.
Not a package and not a folder. "Billing and invoices" is a module; "the API" and
"utils" are not.

## Steps

1. **What counts.** Set `include` to the folders that hold the project's own
   code, and `exclude` to what is never refactored: generated and vendored code,
   applied migrations, snapshots, lockfiles, assets, legal texts. For an extension of
   Business Central, start from the patterns in the configuration's description.
   **Done when** `git ls-files` filtered by them holds only code the project
   wrote and keeps.
2. **The entry points.** One Explore agent per top-level area of the code, in one
   message, read only. Each returns the area's entry points (pages, HTTP routes,
   commands, jobs and timers, event subscribers, reports, a library's public
   functions, a platform's extension points), the capability each
   serves in a few words a user would recognise, and the files each reaches.
   **Done when** every area has reported.
3. **The capabilities.** Group the entry points by capability, and give each
   group the files it reaches. A file several capabilities reach goes to the one
   that decides what it does; a file every capability reaches is shared
   infrastructure.
4. **Shared infrastructure gets modules of its own**, with names that say what
   they do: the request edge and the runtime, the database boundary, the shared
   interface shell, the developer tooling. Their patterns name their folders.
   None of them is defined as "whatever is left": a catch-all grows without
   bound and its counts stop meaning anything (METHOD, lessons).
5. **The size.** A module of a few files is fine. One of more than about a
   hundred files, or one that covers two things a user would name apart, is two
   modules.
6. **The IDs.** Two digits, in the order of the product's flow or the
   lead's priorities. An ID is never reused or renumbered: reviews,
   findings and commits refer to it.
7. **The patterns.** Folder patterns for whole folders (`apps/admin/**`); name
   patterns for a capability's files spread across layers (`**/invoice*`
   and `**/invoice*/**`). The most specific modules first, the shared ones
   last, since the first match wins.
8. **The check.** `modules.mjs --config <draft> --unclaimed` until it lists
   nothing, and the table with no module flagged as owning no file. Then look at
   each shared module's files (`modules.mjs --config <draft> <id>`): a feature's
   file in a shared module is moved to the feature.
   **Done when** both hold.
9. **The approval.** Show the lead the modules: ID, name, what it covers,
   its entry points, its number of files, and the draft's path; to an owner
   (METHOD rule 19), what a person can do with each. Their names and boundaries
   are the lead's to change.
