# Changelog

What changed in the specification, and in which release. Version numbers, bump
rules, and the release procedure are in [`VERSIONING.md`](VERSIONING.md); the
change classes referred to below are defined in [`GOVERNANCE.md`
§3](GOVERNANCE.md#3-classes-of-change).

Only [`spec.md`](spec.md) and the suite generated from it are versioned. Entries
for `docs/**` and `tools/**` appear here only where they change what the suite
tests or how a rule is read.

---

## 0.2.0 — 2026-12-29

**Three Normative changes**, each decided by its own RFC: Chapter 3 states
subtree exchange (RFC [0110](rfcs/0110-subtree-exchange.md)), `L-15` and the
rejection examples let the suite test a refusal (RFC
[0114](rfcs/0114-rejection-examples.md)), and *whitespace* has a definition (RFC
[0130](rfcs/0130-whitespace-denotation.md)). That is why this is a MINOR release
([`VERSIONING.md` §2](VERSIONING.md#2-the-number)).

An L1 implementation moving from 0.1.1 has two things to check: that it refuses
what §2.4 turns away, which the 11 entries of `rejections` test, and that it
trims spaces and tabs and nothing wider, which the new examples in §2.6 test.

The suite this release ships holds **58** examples and **11** rejection cases,
and the specification has **49** rules. The 54 examples of `v0.1.1` are all here
and differ only in `start_line` and `end_line`. Each entry below was written
when its change landed, so its counts, and what it says of the **Version** row,
are as of that day. The three examples the last entry under *Added* records the
reference implementation failing pass as of `mindmapmd` `dd3122e`, which was run
against this suite: **58 of 58**, and all 11 rejection cases refused.

**It claims to close one issue**,
[#124](https://github.com/mindmapmarkdown/spec/issues/124). It does not claim
examples for Chapter 3's four `X` rules, which are still owed for the reason
the first entry gives.

### Added

- **Chapter 3 — subtree exchange, and the `X` rule family.** RFC
  [0110](rfcs/0110-subtree-exchange.md), accepted 2026-12-01 and landed
  2026-12-03. §3.1 fixes what the subtree at a node *is*: `X-1` requires an L2
  implementation to produce it for every node but the root, `X-2` makes that
  node a child of the subtree's root and so discards its depth and its siblings,
  `X-3` empties the new root's `content`, and `X-4` sends a subtree that is not
  well-formed to `S-3`. §3.1.1 is informative and says what `X-2` rules out.

  **Rules go from 44 to 48** — `L` 14, `S` 8, `P` 12, `E` 10, `X` 4. `X` is the
  first family outside Chapter 2, which is why §2's labelling note now ends
  *"These are Chapter 2's families; Chapter 3 adds X."* Four more of the six
  edits RFC 0110's decision requires came with it: §1.3's term *subtree at a
  node*, that labelling note, §1.2.4 L2's third informative paragraph — which
  `X-1` made false — and the *Status of this document* paragraph, which now
  reads *"Chapters 1, 2 and 3 exist."*

  **The sixth edit is not in: the four rules have no examples.** None of the
  suite's 54 examples cite an `X` rule, and Chapter 3 holds no fenced block at
  all; every example still sits in §2.1 through §2.6. RFC 0110's decision asked
  for each subtree example to be placed beside the example for the document that
  contains it, *"so that a reader can check the re-rooting relation the suite
  cannot yet express"*, and that half is still owed. Why the suite cannot decide
  them is recorded rather than left open — it needs an example kind carrying
  more than one tree, which is open question 5 of the same decision — and
  [`VERSIONING.md` §5](VERSIONING.md#5-what-10-would-mean) condition 2 is what
  will require closing it, since it wants an example for every rule or a
  recorded reason there is none.

  **The suite is otherwise untouched.**
  [`examples/examples.json`](examples/examples.json) differs from `v0.1.1` only
  in `start_line` and `end_line` — 54 examples then and now, every `markdown`
  and `tree` byte-identical — because the new chapter sits below them and pushed
  their line numbers down. The same thing 0.1.1 said about `v0.1.0`, for the
  same reason.

  Normative ([`GOVERNANCE.md` §3](GOVERNANCE.md#3-classes-of-change)): it adds
  requirements and withdraws none, so nothing that conformed stops conforming.

- **`L-15`, two kinds of rejection example, and eleven cases.** RFC
  [0114](rfcs/0114-rejection-examples.md), accepted 2026-12-10 and landed
  2026-12-13. `L-15` says an **L1** implementation MUST NOT assign a tree to a
  document that is not a conforming document, which is `S-3`'s requirement for
  the other direction; the pair is printed together at the end of §2.4 and the
  suite can now test both. **Rules go from 48 to 49** — `L` 15, `S` 8, `P` 12,
  `E` 10, `X` 4.

  **`L-15` is scoped to L1 and `S-3` is not, deliberately**, and §2.4 now says
  why: §1.2.4 makes every existing Markdown reader an L0 implementation
  *without modification*, `S-3` never reaches one because an L0 implementation
  is never handed a tree, and an unscoped `L-15` would require a renderer to
  refuse to render — which fails L0, and §1.2.4 sends a requirement that fails
  L0 to §1.4.1 with it.

  **Two example kinds, because a positive example cannot say "and there is no
  tree."** `example non-conforming` carries a Markdown document, `example
  not-well-formed` carries a tree encoded as `E-1` to `E-10` say, and after the
  `.` separator each lists the rule labels it was written for instead of an
  expected tree. No `E` rule is added: §2.6's rules are the tree encoding, which
  `not-well-formed` reuses unchanged, and the example *syntax* has never been
  normative here for the bare kind either.

  **They extract to a `rejections` array of their own**, beside `examples` and
  on a separate counter. Both are forced by §1.4.1: a consumer reading
  `markdown` and `tree` off every entry of `examples` would throw on a case that
  has neither, and a shared counter would renumber every later test each time a
  case was inserted above it.

  **The eleven cases sit beside the rules they exercise in §2.4**, two from
  documents and nine from trees, and every one was run against the reference
  implementation at `f77926c` before it was written down: all eleven are
  refused, projection is refused on all nine trees, and ten report the rule the
  case names. **The eleventh does not** — a `section` label holding a line feed
  is refused through `S-7` where the case is written for `S-8`, a correct
  verdict reached through a rule §2.4 says is read later. That one case is why
  `rules` is documented as a record of what a refusal was observed to report
  rather than as a requirement: a case is satisfied by refusing the input,
  whatever rule is named, or none. `S-3` and `L-15` get no case of their own,
  because they are the rules that say *refuse* and all eleven test one of them —
  so the coverage count over §2.4's nine rules reads 7, by design.

  **§2.4.1's last paragraph is gone, because the first case made it false.** It
  had read *"No example is given for any rule in this section"*, and recorded in
  its place is what measurement found: `S-1` and `S-8` are reachable from a
  document and are now cases of that kind, `S-2`, `S-4`, `S-5` and `S-6` cannot
  be reached by any Markdown input at all, and `S-7` is given tree cases only.
  The rewrite deliberately does **not** repeat RFC 0114's claim that no document
  reaches `S-7` — that RFC's own decision recorded a document that does, found
  by re-measuring on the day it was accepted, and it gets there through a term
  §1.3 does not define yet (RFC
  [0130](rfcs/0130-whitespace-denotation.md), filed 2026-12-10).

  **[`examples/README.md`](examples/README.md) is new**, and is the obligation
  RFC 0114's unresolved question 2 accepted in place of making the suite's
  format normative: it specifies the artifact a consumer reads — the top-level
  members, both arrays, every field of both, and the separator — and says that
  it is not normative and moves to the `conformance` repository when that
  exists.

  **The positive suite is untouched.**
  [`examples/examples.json`](examples/examples.json) still holds **54**
  examples, every `markdown` and `tree` byte-identical to `v0.1.1`; what is new
  is the `rejections` array with 11 entries. The extractor refused an
  unrecognised flavour before this change and now knows exactly three info
  strings; its tests go from 18 to 29.

  Normative ([`GOVERNANCE.md` §3](GOVERNANCE.md#3-classes-of-change)): `L-15`
  adds a requirement and withdraws none, and no document's conformance changes —
  an implementation that already refuses what §2.4 turns away alters nothing.
  What changes is that the suite can tell whether it does.

- **`whitespace` is a space or a tab, and §1.3 now says so.** RFC
  [0130](rfcs/0130-whitespace-denotation.md), accepted 2026-12-24 and landed the
  same day. The word is used normatively in **six** places across five
  operations — `L-11`'s info-string trim, `E-4`'s label trim, `E-10`'s leading
  arithmetic and the bound it computes, `E-10`'s trailing prohibition, and
  `P-8`'s — and **none of them is edited**. The definition is the whole
  change: a non-breaking space, a zero-width no-break space, an em space and
  every other Unicode space character are ordinary content. They are kept in a
  `label`, they do not make a line "end in whitespace", and they are not
  trimmed.
  [#124](https://github.com/mindmapmarkdown/spec/issues/124) closes with this.

  **The informative paragraph beside it lands corrected.** RFC 0130 proposed it
  saying CommonMark has *three* trimming rules that read *spaces or tabs*; there
  are **four**, because a setext heading's raw content (CommonMark §4.3) is
  formed by *"removing initial and final spaces or tabs"* too. The RFC's own
  decision found this when it re-measured on its closing day and said the
  paragraph must not land as written. The assignment by purpose is unchanged —
  no CommonMark trim uses the wide class, and the wide class is used for inline
  delimiter flanking, where the question is what a reader sees as a word
  boundary.

  **§2.6 gains four examples, where the RFC listed three.** The fourth, `-` and
  a lone U+00A0, is the question RFC 0130's decision left open for this landing
  to weigh, and it is taken because it states something the other three do not:
  a line holding one non-breaking space is **not a blank line**, so the item has
  that label rather than the empty one a bare marker gives — it reaches `P-7`,
  not just `E-4`. The other three are a label beginning with U+00A0, a line
  **ending** in one, which `P-8` and `E-10` do not forbid, and the trailing
  **space** that is removed, written `␣`. That third document is conforming and
  not canonical, and settles on the first round trip. RFC 0130 recorded the
  trailing-space case as something the suite could not carry; it has been able
  to since 2026-08-26, which the acceptance also corrected.

  **The suite goes from 54 examples to 58**, the 11 rejection cases unchanged,
  and no rule is added or renumbered — `L` 15, `S` 8, `P` 12, `E` 10, `X` 4,
  **49**. The three examples carrying U+00A0 are the first in this suite that
  the reference implementation fails: measured at `mindmapmd` `b18d2f0`, it
  passes **55 of 58** and fails exactly those three, two because its label trim
  is the host language's and one because its CommonMark port empties the
  paragraph and the line is then read as a link reference definition. Both
  causes are
  [`mindmapmd` 34](https://github.com/mindmapmarkdown/mindmapmd/issues/34), and
  neither is new.

  Normative ([`GOVERNANCE.md` §3](GOVERNANCE.md#3-classes-of-change)): a
  document whose label ends in U+00A0 had no settled reading and now has one,
  and an implementation that trims the wide class stops conforming.

### Changed

- **`spec.md` says 0.1.1, which is what 0.1.1 shipped claiming not to be.**
  `v0.1.1` was tagged, published, and attached to its GitHub release with a
  `spec.md` whose header read **Version** `0.1.0`. The release commit touched
  only this file, on the reasoning that the rules had not changed — true of the
  rules, and false of the row that names which release they are. Anyone who
  downloaded the specification from the 0.1.1 release read that it was 0.1.0.

  The row is now `0.1.1` and **Last updated** is `2026-11-18`, the day it was
  corrected. No rule, example or requirement changes, so this is **Editorial**
  under [`GOVERNANCE.md` §3](GOVERNANCE.md#3-classes-of-change) and the suite is
  byte-identical.

  **`tools/check-version-row.mjs` stops it happening again**, and it is the same
  bargain `check-last-updated.mjs` struck for the row beside it after that one
  went stale for three months. It compares `spec.md`'s **Version** row with the
  newest release heading in this file and fails when they disagree — which is
  how the defect above was found, by writing the check and running it. Ten tests
  pin it, including the two cases it must stay quiet on: a repository with
  nothing released, and an `## Unreleased` heading above the newest release.

  CHANGELOG.md rather than `git tag`, for three reasons.
  [`VERSIONING.md` §6](VERSIONING.md#6-release-procedure) makes a dated entry
  here a condition of releasing, so the entry exists by the time the row
  matters; the check then needs no git and no network, so a shallow CI clone and
  a contributor's machine get the same answer; and a tag can be pushed after the
  merge that should have carried the row, which is the window the check closes.

- **`spec.md` named its release a second time, in prose, and the check read only
  the row.** The entry above corrected the **Version** row. Four lines below it
  a sentence still read *"released as 0.1.0"*, untouched, and
  `tools/check-version-row.mjs` matched a regex against the row alone — so
  `spec.md` would have gone on contradicting itself through 0.2.0 with CI green
  over it. The sentence now points at the row instead of restating it, which is
  the treatment the duplicated translations line got one release earlier: delete
  the copy rather than correct it, then check that it cannot come back.

  `check-version-row.mjs` gains `versionsInProse` — `spec.md` must not spell a
  release number anywhere but the **Version** row. The hard part is that a
  release number and a section number are spelled alike: `0.1.1` and `§1.2.4`
  are both three dot-separated runs of digits. Two occurrences are therefore
  excluded, one written after `§` and one on a heading line, which is where a
  section number appears without its `§`. Measured on `spec.md` before the rule
  was written, that takes sixty-odd matches down to exactly two — the row, and
  the sentence this was written for.

  Editorial, and the suite is byte-identical: `examples/examples.json` does not
  differ from the commit before it in any field.

---

## 0.1.1 — 2026-11-17

**No rule changed, and nothing that conformed stops conforming.** What changed
is which prose claims to be a rule. §1.2.2 of [`spec.md`](spec.md) says that
anything not marked *(Informative)* is normative, and the document had never
been read against that sentence: **104** blocks of explanation sat unmarked,
because a marking's run stops at a fence and most explanation in this
specification sits immediately below a fenced example, out of every marking's
reach.

Each of the 104 has now been read once, one block at a time, against §1.2.2's
own test — *does this create an obligation an implementation could be found
non-conformant against?* **81** were explanation and now carry a marking: 77 by
a paragraph marking of their own, and 4 under one heading marking. The **23**
left unmarked are unmarked because a reading found each states a requirement,
and every verdict's reasoning is in the entries below and the commits they name.
Paragraph-level markings in [`spec.md`](spec.md) go from **36** to **113**.

[`examples/examples.json`](examples/examples.json) differs from `v0.1.0` only in
`start_line` and `end_line`. No example's input, expected tree or heading
changed, so an implementation pinned to the suite sees renamed tests and not one
changed assertion.

Clarifying throughout ([`GOVERNANCE.md`
§3](GOVERNANCE.md#3-classes-of-change)), which is why a release that touches 81
blocks of the specification is a PATCH ([`VERSIONING.md`
§2](VERSIONING.md#2-the-number)).

### Changed

- **§1.1.1's two blocks are informative, and #97's last open verdict is
  settled.** [#107](https://github.com/mindmapmarkdown/spec/issues/107). The
  fourth batch of [#97](https://github.com/mindmapmarkdown/spec/issues/97) left
  one verdict in doubt: the first batch had recorded §1.1.1's two blocks
  normative as *scope statements*, while RFC 0093's classification table counted
  five blocks of exactly that shape informative. Both blocks fail §1.2.2's
  content test — neither states behaviour an implementation could be found
  non-conformant against — so both now carry a marking.

  **The one argument against was a claim about shape, and measuring it reversed
  it.** A paragraph marking's run stops at a list, so marking §1.1.1's lead-in
  covers the lead-in alone and leaves the four numbered items below it unmarked.
  That looked like an arrangement the document does not use. It is the one the
  document already used most: before this change **52** marked blocks ended in a
  colon, and **all 52** were followed by a fenced block — which §1.2.2 declares
  normative outright. An informative lead-in above an unmarked normative
  continuation is this specification's commonest shape, not a new one. §1.1.1's
  is the 53rd, and the first whose continuation is a list rather than a fence.

  **RFC 0016 is the other precedent, and this change leaves it intact.** Its
  `R-1` removed §1.1.1 *item 4 — Node identity*, in a change classed Normative.
  That edit was to the numbered **list**, not to either prose block; a list is
  neither a paragraph nor a bold block, so it was never in #97's count, and it
  stays normative. What RFC 0016 edited by RFC still takes an RFC to edit.

  **The second block withdraws nothing.** *"The correspondence is between a
  document and a **tree** … A mindmap is one of many projections of a tree, and
  is out of scope; see §1.1.2"* ends by naming where its content lives, and
  §1.1.2's table carries it — the *Kinds of view — mindmap, outline, graph,
  slide, table* row. The positive half stays in §1.1.1's unmarked list, whose
  items 1 and 2 are the two directions. And no requirement anywhere in the
  document cites §1.1.1: `grep -n '1\.1\.1' spec.md` returns one hit, which is
  §1.1.1's own heading.

  `UNREAD_PIN` 25 → **23**, still at its floor. The pin's comment no longer
  counts *scope statements* among the normative remainder: §1.1.2's two are in
  the count because each is the only statement of its own content — one is where
  a permission lives, the other the only statement that HTML is out of scope —
  and not because of where in the document they sit.

- **The rest of Chapter 2 is read, and #97's reading is complete.** The fourth
  and last batch of [#97](https://github.com/mindmapmarkdown/spec/issues/97):
  §2.3, §2.4, §2.5.2, §2.6 and §2.7 — 28 blocks, of which 26 become informative
  and 2 stay normative. Every one of the 104 blocks RFC 0093 measured has now
  been read once.

  **#97's four sharply-named blocks are done.** Three of them were in this
  batch — `**Why the two cases differ.**`, `**Why no line may end in
  whitespace.**` and `**This is a test fixture encoding and nothing more.**` —
  and RFC 0093 had already named each informative, the last of them against the
  fifth row of its own classification table: *a statement about this
  specification or its scope, not about an implementation*. The fourth,
  `**Nothing in L-10 parses the block.**`, was marked in the second batch.

  **Two stay normative, and both are rule text that a paragraph break
  separated from its rule.** §2.4's first paragraph *defines* well-formed, which
  S-3 then requires implementations to reject against; and §2.6's *"No line of a
  recorded string may end in whitespace"* is E-10's own last paragraph. With
  L-11's three definitions from the second batch that makes **four** blocks in
  the count for the same reason — a rule whose body runs past one paragraph has
  its continuation counted as prose, because the tool only excludes a block that
  opens with `**L-11.**` and the like.

  **One verdict changed on reading the rule it defers to.** §2.4's second
  paragraph — *"A document whose tree would not be well-formed is not a
  conforming document, and lift assigns it no tree"* — read as normative until
  §1.2.3 was checked against it. Every clause is already there: *"whose tree is
  well-formed (§2.4)"* in the definition of a conforming document, and *"It is
  Markdown that this specification does not assign a tree to"* in its last
  paragraph. The paragraph restates and cites; it is informative.

  **§2.7 now carries no normative text at all.** Its one unmarked paragraph said
  so itself — *"§1.2.4 L1 already requires this"* — and it takes a paragraph
  marking rather than one on the heading: §2.7 is the last subsection of the
  chapter, so a heading marking would have no later heading to stop at and would
  reach past the chapter to the licence footer.

  `UNREAD_PIN` 51 → **25**, which is its floor. All 25 are blocks a reading
  settled as normative, so the pin now measures a set that is finished rather
  than a backlog, and the tool's header and the pin's own comment are rewritten
  to say what the number catches now.

  **One question is left open, and it is in Chapter 1.** The first batch
  recorded §1.1.1's two blocks as normative, calling them scope statements —
  and RFC 0093's classification table counted five blocks of exactly that shape
  as informative. §1.1.2's two are not in doubt: one is where a permission
  lives, by RFC 0093's own accounting, and the other is the only statement that
  HTML is out of scope, which the table above it does not list. §1.1.1's two
  are. Reversing a verdict that has already merged belongs in its own change,
  with its own reasoning, rather than inside a batch whose subject was
  Chapter 2.

- **§2.2's example lead-ins carry a marking.** The third batch of
  [#97](https://github.com/mindmapmarkdown/spec/issues/97): the 31 sentences
  that introduce §2.2's examples, all of them informative. This is the batch
  that is one pattern rather than 31 readings — every one of them says what the
  example below it demonstrates, and the requirement it demonstrates is stated
  in a rule.

  **Twenty cite the rule outright**, in parentheses — `(L-2)`, `(L-11)`,
  `(E-5, E-10)`, `(P-7)`. The other eleven carry no identifier because they
  continue the block above them in the same series (*"The same for a thematic
  break"*, *"and written with a backslash"*, *"A tilde fence is recorded with
  backticks, for the same reason"*, *"including inside a list item"*), or are an
  observation about the example rather than a claim about lift (*"Had the two
  columns been removed, `- n3` would have come back at two columns"*).

  Four needed checking against the rule they defer to, because each states
  something that reads like a requirement: the indentation arithmetic
  (E-10's *"no line of it keeps more leading whitespace than its first line gave
  up"*), a table's block name (E-5's *"the CommonMark block type name"*),
  trailing whitespace that is not a hard break (E-10's last paragraph), and an
  empty label's first content entry (P-7's last sentence, word for word). All
  four are stated normatively; the lead-ins restate them.

  **No run overreached**, which is the useful fact about marking 31 adjacent
  blocks: a fenced example sits between almost all of them, and where two are
  adjacent both are marked.

  `UNREAD_PIN` 82 → **51**. §2.2 is finished apart from L-11's three definition
  paragraphs, which the previous batch recorded as the rule's own body.

- **`spec.md` says 2026-11-15.** The row moves because the day did, so no
  same-day acceptance was needed for this change.

- **§2's chapter lead-ins, §2.1, and §2.2's rationale are marked; five blocks
  stay normative.** The second batch of
  [#97](https://github.com/mindmapmarkdown/spec/issues/97): 19 blocks, split
  from the rest of §2.2 by the kind of decision rather than by position — these
  are the ones where the answer differs block by block, and the 32 example
  lead-ins that remain are one pattern.

  **Fourteen became informative.** The two §2 lead-ins say what the chapter does
  and how rules are labelled. §2.1's four are an example lead-in, a comparison
  of the two trees that follow, a permission already given by S-1's silence, and
  a pointer to §2.4. §2.2's eight are rationale for L-10 through L-13 — the
  reasons the rules read as they do, each citing the rule it explains.

  **The flagship case is two sentences ten lines apart.** `*(Informative)*
  Sections nest by heading level:` has carried a marking since RFC 0093, and
  `Items nest by indentation:` directly below it did not — same job, same
  section, and the only difference between them is that a fenced example sits in
  between, where a run stops. That pair is what #97 is, in two lines of the
  document.

  **Five stay normative.** §2.1's first two define what a kind is and that it
  distinguishes trees, which E-3 and E-7 encode but neither states. The other
  three are the definitions of **content**, **info string** and **fence** — they
  are L-11's own body, split into separate paragraphs, so the rule's `**L-11.**`
  opening does not reach them and the tool counted them as prose. Marking any
  one would leave L-11 with three undefined terms.

  **Two verdicts were overturned by the checker, not by argument.** Marking the
  L-2 rationale made its run reach the L-10 blank-line paragraph, and marking
  the L-13 rationale reached the first example lead-in of §2.2. The second was a
  batch boundary drawn one block too early. The first was a classification
  error: the L-10 paragraph defines *blank*, which L-10 itself does not, so it
  looked normative — but `blank` is used **ten times across six rules** (L-10,
  L-13, P-4, P-7, P-11, P-12), none of them inside this paragraph, and eight in
  rules it says nothing about. Either the deferral to CommonMark is tacit
  everywhere, or the specification has eight undefined uses. It is tacit, so the
  sentence is a reminder and the paragraph is informative.

  `UNREAD_PIN` 96 → **82**.

- **Chapter 1's informative prose carries a marking, and the rest of Chapter 1
  is recorded as normative.** The first batch of
  [#97](https://github.com/mindmapmarkdown/spec/issues/97), which is the set RFC
  0093 did not reach: prose that no `*(Informative)*` marking ever carried,
  because a run stops at a fence and most explanation in this specification sits
  just after a fenced example. 26 blocks read, one at a time, against §1.2.2's
  content test — *does anything here create an obligation an implementation
  could be found non-conformant against?*

  **Eight became informative.** *Status of this document* takes the marking on
  its heading, which covers all four of its blocks: the section says what state
  the document is in and nothing an implementation does. Four paragraphs take
  their own marking — §1.1.1 on why constraining both directions is the point,
  §1.2.4 on what L2 makes possible, §1.3 on how to read the entries below it,
  and §1.4 on why each principle is stated with a consequence.

  **Eighteen stay unmarked, which is a result and not a gap.** Three reasons did
  the work, and each is the reason a formatting test cannot do this:

  | Block | Why it is normative |
  |---|---|
  | §1.1.2's lead-in | It **grants a permission** — implementations "are free to" do what is out of scope, and "doing so does not affect conformance". Marking it would withdraw the permission, which narrows what conforms |
  | §1.2.3's opening | "a conforming implementation **is required to** handle documents that do not conform" — an obligation with no BCP 14 keyword in it, which is exactly the shape RFC 0093's *Alternatives* warned about |
  | §1.4.1, §1.4.2, §1.4.3, §1.4.4 | Each principle is one unit with the *Consequence* beside it, and §1.4's own lead-in says so: each "is stated with the consequence that makes it checkable". #97 already classifies §1.4.2's *Consequence* as normative, and its three siblings do identical work |

  The §1.4 verdict was **measured rather than argued**: marking §1.4.1's
  principle makes its run reach the *Consequence* at the next paragraph — a
  `*Consequence:*` lead-in is italic, so it stops no run — and
  `check-informative.mjs` then reports it. The only way to satisfy the check
  would be to mark the *Consequence* too, which withdraws a requirement. The
  attempt to mark the principle is the proof that it should not be marked.

  The remaining blocks are definitions (§1.2.3's *conforming document* and
  *canonical document*), scope statements (§1.1.1's two, §1.1.2 on HTML), and
  §1.2.2 itself, which is the rule about markings.

- **`tools/check-informative.mjs` pins the set it cannot classify.** It gains a
  second job: count the unmarked prose blocks that no marking reaches and fail
  when the count **rises**. It does not classify them, for the reason #97 gives
  — this specification states requirements as plain facts, so no formatting test
  separates a rule from rationale, and marking a rule withdraws it. The pin is
  `UNREAD_PIN`, **96** after this batch, down from 104; a count that falls is a
  pin to lower in the same commit, so the number in the tool is always the
  number in the document. Eight more tests, 72 in all.

- **`tools/check-last-updated.mjs` can tell a second change on the same day
  from a forgotten date.** It could not, and the gap was not theoretical: the
  question it can fail on is *did the text change without the date changing?*,
  which is the same answer in both cases. It stopped the 0.1.0 release edit on
  2026-11-14 and the first batch of
  [#97](https://github.com/mindmapmarkdown/spec/issues/97) straight after it,
  and what it amounted to was a rule nobody decided — that `spec.md` may be
  changed once a day.

  When the row did not move, the check now reads **one** date from the
  repository: the date on which the base last changed `spec.md`. A row no older
  than that date is a second change on the same day and is accepted, with the
  reason printed.

  **The asymmetry is the whole design.** That date can only ever *excuse*; it
  can never cause a failure. Using a timestamp to excuse costs one stale date in
  a rare case, and using one to fail costs the credibility of every red build —
  which is the trade this tool's header has always named, and it is why the
  clock was kept out in the first place. If git cannot answer, the rule stands
  exactly as it did before.

  **What it gives up, measured on the failure it was written for.** `spec.md`
  said `2026-07-27` for three months and survived seven commits. Under this rule
  it survives **one**: the changes on 2026-08-11 and 2026-08-26 are the test, and
  the first is excused while the second fails, because by then the base's own
  date has moved past the row. Six tests pin that direction, including that a
  missing or malformed row is never excused into passing.

---

## 0.1.0 — 2026-11-14

**The first release.** `v0.1.0` names one state of [`spec.md`](spec.md) together
with the suite generated from it, which ship as a pair and cannot disagree
([`VERSIONING.md` §1](VERSIONING.md#1-what-is-versioned)). Everything below is
what that tag contains, and the record of how it got there.

The number promises no stability. Below 1.0 it identifies a state, and a Breaking
change bumps MINOR rather than MAJOR ([`VERSIONING.md`
§3](VERSIONING.md#3-before-10)). What it buys is naming: an implementation can
say what it built against and a bug report can say what it read, neither of which
is possible against a moving `main`.

### Added

- **Chapter 1** — scope, conforming documents and implementations, the
  conformance ladder, terminology, and the design constraints the rest of the
  specification is held to.
- **Chapter 2** — the rules that decide which tree a document denotes and which
  document a tree denotes: 44 rules labelled `L-`, `S-`, `P-`, and `E-`.
- **The tree encoding used by examples** (§2.6). Examples state an expected tree,
  and the notation they state it in has to be specified or two implementations
  read the same suite differently.
- **A generated conformance suite.** [`examples/examples.json`](examples/examples.json)
  is extracted from the examples written inline in `spec.md` and is never
  hand-edited, so the specification and its tests cannot drift apart.
- **§2.2.1, how an implementation finds a definition** — informative. A link
  reference definition is removed from the document before the parser builds the
  tree, so `L-13`’s entries have to be recovered from the source text; the
  subsection describes one method that does, and requires nothing. RFC
  [0051](rfcs/0051-link-reference-definitions.md) wrote it, the landing of
  2026-10-31 held it back because 0051’s decision forbade claiming the method
  sufficient while [mindmapmd#18](https://github.com/mindmapmarkdown/mindmapmd/issues/18)
  stood, and it is corrected for that fix: neither a list’s range nor its marker
  line is cover, and what keeps a bare marker from reading as a definition is
  what follows the marker rather than what covers the line.
- **`tools/check-informative.mjs`** — fails when a paragraph following a
  paragraph-level *(Informative)* marking is itself unmarked, and `--measure`
  prints the figures RFC 0093 states so they can be re-derived from the text
  rather than trusted. It reports a candidate rather than ruling: the
  specification opens both rules and informative emphasis with bold lead-ins, so
  no formatting test separates them, and a finding is a question for a human.
  Run in CI beside `extract-examples --check` and `check-links`.
- **`L-14`** — a line ending is a line feed, a carriage return and a following
  line feed, or a carriage return alone, and lift records every one of them as
  a single line feed. No `label` and no `source` may contain a carriage return.
  `spec.md` had said nothing about line endings, so `E-5` recorded what the file
  carried and `P-8` forbade writing it back: **103 of 784 real files — 13.1% —
  were not conforming documents**, every one of them by `S-7`, and 186 of the
  784 carry a carriage return. With the rule none is refused and **no document
  stops conforming** — the only pure widening of this cycle. A CRLF document is
  conforming and not canonical; its bytes settle on the first round trip, which
  is the cost `L-9` and `L-10` already pay. No example is given, and §2.2 says
  why: the suite is extracted from this file, which cannot hold two line
  endings.
  RFC [0091](rfcs/0091-line-endings.md), accepted 2026-11-13; closes
  [#89](https://github.com/mindmapmarkdown/spec/issues/89)
- **`P-10`** — a node's `content` is written before any of its children. Implied
  by `L-3` and stated because the failure it prevents is silent
  ([#23](https://github.com/mindmapmarkdown/spec/issues/23)).

### Changed

- **Every *(Informative)* marking now reaches its own run, and the two longest
  runs are subsections.** §1.2.2 says a paragraph-level marking covers that
  paragraph alone, and the document did not obey it: sixteen markings carried
  **42 further blocks** of rationale, history and measurement into the normative
  surface, where explanatory prose was never drafted to stand. Twenty-one of
  those blocks now carry their own marking; §2.4's tail and §2.5's explanation
  of its rules become **§2.4.1** and **§2.5.1**, which take a heading-level
  marking instead of twelve and eight repetitions down a page; and §2.5's worked
  examples gain **§2.5.2** so the informative heading closes before them. §1.2.2
  itself is unchanged — the defect was the document, not the rule. No
  requirement is added or removed, and no example's input or expected tree
  changes: strip the markings and the three headings and the file is
  character-identical to what it replaces. Nine examples report `section`
  `2.5.2` and `heading` *Projection worked through* rather than §2.5's, which
  the reference implementation reads only to name a test. RFC 0093
  ([#93](https://github.com/mindmapmarkdown/spec/pull/93)), accepted 2026-11-09

  **This is the 42 blocks a marking carried, and not every unmarked informative
  block.** A run stops at a fence, and most of the explanation in this document
  sits immediately after a fenced example, so no marking ever reached it: 109
  blocks outside §2.4.1 and §2.5.1 are neither a rule nor a §1.3 term, 5 of them
  carry a BCP 14 keyword, and the other 104 need reading one at a time. RFC
  0093's decision measures that set, and
  [#97](https://github.com/mindmapmarkdown/spec/issues/97) tracks it — marking a
  block that is in fact normative *withdraws* a requirement, and no keyword test
  tells the two apart. It is Clarifying either way, so it does not hold 0.1.0.
- **The ten rules accepted for 0.1.0 are in `spec.md`.** Everything decided
  between 2026-09-29 and 2026-10-29 landed in one pull request, because each
  rule's hole was another rule's premise and a specification that states a rule
  it breaks is worse than one that waits. Chapter 2 grows from 34 rules to 43,
  and the suite from 25 examples to 54.

  | | |
  |---|---|
  | **Ordered lists keep their numbers** | `L-12` records an item's `ordinal` and `delimiter`; `S-5` and `S-6` bound them; `P-3` writes the marker, `P-4` indents to the marker's width rather than two columns, `P-12` keeps a restart separable; `E-2`, `E-8` and `E-9` encode them. RFC [0039](rfcs/0039-ordered-lists.md) |
  | **A link reference definition is node content** | `L-13` records a run of definitions opaquely, as `L-10` records front matter, and `E-5` admits the second block type name this specification defines. Projection used to drop them silently. RFC [0051](rfcs/0051-link-reference-definitions.md) |
  | **Front matter does not open on a blank line** | `L-10` gains the condition, so a note that opens with a horizontal rule and carries a later one keeps its text. RFC [0048](rfcs/0048-front-matter-blank-line.md) |
  | **A label is the node's first *inline* content** | `L-2` and `E-4`: only a paragraph can be a label, and any other first block is content where it stands. An item opening with a thematic break had the label `---`, which `- ---` cannot write back. RFC [0072](rfcs/0072-label-is-inline-content.md) Part 1 |
  | **A label's later lines lose the container's columns** | `E-4` via `E-10`, and `P-1` writes them back at the item's content column. RFC [0057](rfcs/0057-multi-line-label.md) Part 1 |
  | **A soft break in a label is one space** | `E-4`, because a soft break inside a heading renders as a space and folding it changes nothing a reader can see; `S-8` then refuses a `section` label with a line feed, which only a hard break can now be. RFC [0067](rfcs/0067-soft-break-label.md) |
  | **No recorded line ends in whitespace** | `E-10`, except a code block's content, where the spaces are the code. One stray space at the end of a paragraph used to leave a tree with no canonical projection at all. RFC 0057 Part 2 |
  | **A block's later lines lose the lesser of two numbers** | `E-10`: what the first line gave up, and what `P-4` will put back. They differ only where `L-3` attaches a block to a node it was not written inside, and the four possible answers were measured. RFC [0079](rfcs/0079-block-indentation-removed.md) |
  | **Two blank lines that broke a tree** | `P-7` gains a blank line between a label and an empty first child (RFC [0046](rfcs/0046-empty-first-child.md)) and loses the one after a bare marker that has children (RFC [0069](rfcs/0069-empty-label-definition.md)). Each is the only spelling of its tree that lifts back |
  | **`P-4` may not indent to four columns after a bare marker** | where CommonMark reads four as code. Three is the largest that is not. RFC 0072 Part 2 |
  | **A document whose tree is not well-formed does not conform** | §1.2.3 gains a third condition and §2.4 says lift assigns such a document no tree — which is how `S-1` has always worked, now said for every rule in that section. RFC [0085](rfcs/0085-well-formed-or-not-conforming.md) |
  | **`S-7` — a tree must survive its own projection** | accepted 2026-10-01, deferred past 0.1.0 on 2026-10-02, and landing here because RFC 0085 changed what its third condition was for. RFC [0043](rfcs/0043-well-formed-round-trip.md) |

  Two things were done that no RFC asked for, and both were forced by putting the
  rules in one document. `E-10` is new: RFC 0079's decision required `E-4`'s
  indentation arithmetic and `E-5`'s to be "one piece of arithmetic stated once,
  with the label and the content block as its two cases", so that they cannot
  drift, and `E-10` is that rule — it also absorbs RFC 0057 Part 2, which had
  proposed the same sentence twice. And `P-4` now names the **content column**
  once, where RFC 0039, RFC 0072 Part 2, `P-1` and `E-10` would otherwise each
  have restated it.
  **`P-1` is narrowed**: it said an `item` is written as a *bullet* list item,
  which `P-3` now contradicts for an ordered item.

- **A content block's `source` no longer carries its container's indentation,
  and every code block is recorded in one form.** `E-5` recorded a block's source
  "verbatim", which kept the indentation of any list item containing it — an
  ordinary two-line paragraph under an item failed the round-trip — and left a
  code block's source depending on how it was spelled, including one spelling
  that survived the round-trip while the code inside it changed. `E-5` now
  removes a container's columns from every line of a block; new `L-11` records
  every code block fenced, holding CommonMark's own notion of its content; `P-5`
  admits a tilde fence for the one info string backticks cannot carry; and `P-8`
  stops forbidding trailing whitespace on a line where it is the code. Four
  examples are added and the suite grows from 21 cases to 25 — no existing
  example changes. RFC [0038](rfcs/0038-content-block-source.md), accepted
  2026-09-28; closes [#19](https://github.com/mindmapmarkdown/spec/issues/19).
- **Front matter is root content, not a node.** A document opening with a
  `---`-fenced block lifted to a spurious `section` node, because CommonMark
  reads the closing fence as a setext heading underline. `L-10` makes the run of
  lines one opaque entry of the root's `content`, `S-4` fixes its position,
  `P-11` writes it back, and `E-5` admits the one block type name this
  specification defines. RFC [0022](rfcs/0022-front-matter-root-content.md),
  accepted 2026-09-11; closes
  [#17](https://github.com/mindmapmarkdown/spec/issues/17).
- **Node identity is no longer defined**, and conformance level **L2 (Identity)
  is removed**; the level that was L3 becomes L2 with its requirements unchanged.
  Identity as merged could not be assigned deterministically, which made every
  example in the suite unwritable — not only the ones about identity. RFC
  [0016](rfcs/0016-remove-node-identity.md), accepted 2026-08-27.
- **The heading/list distinction is part of the tree**, not a spelling of it:
  every node carries a `kind`, either `section` or `item`. RFC
  [0004](rfcs/0004-canonical-hierarchy.md), accepted 2026-08-10.
- **Example coverage** raised from 6 rules to 26 of 29 — 18 examples at the
  time, 21 now. Every expected tree is checked against an independent CommonMark
  parse. `S-1`, `S-2`, `S-3`, and `S-4` remain untested and cannot be tested in
  this format: they constrain trees, and lift cannot produce a tree that violates
  them.

### Open before 0.1.0

A release cannot be cut while a Normative question is undecided, because deciding
it afterwards makes it Breaking rather than Normative.

| Question | Proposal | Comment period ends |
|---|---|---|
| [#35](https://github.com/mindmapmarkdown/spec/issues/35) — `L-10` swallows a document that opens with a thematic break and carries a later one. RFC [0037](rfcs/0037-front-matter-opening-thematic-break.md) proposed keeping `L-10` and was **rejected 2026-09-28**: a reader reported writing every note that way. A second reader then pointed out that **Pandoc already has the replacement rule** | RFC [0048](rfcs/0048-front-matter-blank-line.md) — front matter does not open on a blank line | **Accepted 2026-10-13**, two days after its period ended. #35 is closed |
| Whether an ordered list's numbers are part of the tree — left open by RFC [0004](rfcs/0004-canonical-hierarchy.md), and **missing from this list until 2026-09-15** | RFC [0039](rfcs/0039-ordered-lists.md) — ordered items record their ordinal and delimiter | **Accepted 2026-09-29.** The rules land in `spec.md` as their own pull request |
| [#40](https://github.com/mindmapmarkdown/spec/issues/40) — projection drops every link reference definition. **Deferred on 2026-09-15; the deferral was withdrawn on 2026-09-29**, because RFC 0039 turns the loss into an ill-formed tree: ordered lists separated by a definition lift to a restart with nothing between them, which `S-5` rejects and `S-3` requires refusing to project | RFC [0051](rfcs/0051-link-reference-definitions.md) — a definition is node content, recorded opaquely | **Accepted 2026-10-13.** Lands with 0039, 0046, 0057, 0067, 0069, 0072, 0079 and 0085 — **not** with 0058, which was rejected 2026-10-29. The prototype defect about a definition on a list marker’s line ([mindmapmd#18](https://github.com/mindmapmarkdown/mindmapmd/issues/18)) was **fixed on 2026-11-05** ([mindmapmd#26](https://github.com/mindmapmarkdown/mindmapmd/pull/26)), which released the one part of this RFC the landing held back — §2.2.1, the informative note on how an implementation finds a definition, which 0051’s own decision forbade claiming sufficient until those documents were found |
| [#45](https://github.com/mindmapmarkdown/spec/issues/45) — an item with a label whose first child has an empty label has no canonical projection, so a tree lift produces cannot be written back | RFC [0046](rfcs/0046-empty-first-child.md) — one blank line between the label and the nested list in that position | **Accepted 2026-10-01.** Lands with 0051, 0057, 0067, 0069, 0072, 0079 and 0085 — **not** with 0058, rejected 2026-10-29 |
| [#55](https://github.com/mindmapmarkdown/spec/issues/55) — a multi-line label below the top level keeps the indentation of the item holding it, and `P-4` adds it again, so the document does not survive the round trip. Found 2026-10-02 | RFC 0057 ([#57](https://github.com/mindmapmarkdown/spec/pull/57)) **Part 1** — a label's later lines lose what the first line gave up, and `P-1` writes them back at the node's content column | **Accepted 2026-10-29**, thirteen days late, by **resolution 2** of the objection of 2026-10-14: RFC 0085 makes the five documents *non-conforming* rather than broken round trips, which is the answer the objection said needed #74’s argument. Measured that day on `rfc/0057p1-on-0085`, where one process lifts both ways — the five occur in **no** real file, and Part 1 corrects **3,436 labels in 258 of 773 real files (33.4%)**, which without it record the list’s indentation inside the label text. Rejecting Part 1 would not have avoided a refusal: a hard break below the top level has no canonical projection without it |
| [#59](https://github.com/mindmapmarkdown/spec/issues/59) — a recorded `source` or `label` whose line ends in whitespace has **no** canonical projection: `P-9` writes it back and `P-8` forbids the result. One stray space at the end of a paragraph is enough. Found 2026-10-02 | RFC 0057 ([#57](https://github.com/mindmapmarkdown/spec/pull/57)) **Part 2** — no line of a recorded string ends in whitespace, except a code block's content | **Accepted 2026-10-29**, thirteen days late. Nothing was ever filed against the rule; it was held only because no prototype carried it without Part 1. `rfc/0057p2-on-accepted` is that prototype, measured the way the defect appears — `P-8` checked on the projection, since a tree with no canonical projection fails no round trip. Three projections break `P-8` without it, none with it, and a code block keeps its trailing spaces |
| [#56](https://github.com/mindmapmarkdown/spec/issues/56) — a content entry whose `source`, written where `P-9` writes it, is read back as a different construct. **Two arrangements.** First: a definition leaves a paragraph whose first line is a paragraph only because it cannot interrupt one, and after `P-7`'s blank line that line opens a list. Second, found later the same day: a paragraph whose source is *exactly* a definition — `[y]: /y` then `---` — becomes a definition when written with a blank line after it | RFC 0058 ([#58](https://github.com/mindmapmarkdown/spec/pull/58)) answers the **first**, and was **revised on 2026-10-05**: keeping the paragraph adjacent is not enough, because a definition ends the paragraph it came out of and `- a` or `=` below it starts a block. The line is also indented four columns, the fewest at which no CommonMark block begins. The second arrangement was **not a specification question at all** — commonmark.js leaves an empty paragraph behind, covering the definition's own line, and lift recorded an entry for it. Fixed in [mindmapmd#11](https://github.com/mindmapmarkdown/mindmapmd/pull/11) | **RFC 0058 rejected 2026-10-29.** #84 part 2 was never answered and no amendment was available: the rule applies to two `block` names and the tree does not record whether a blank line stood between those two entries, so telling the two documents apart would mean adding a field to the encoding. **#56 is answered by RFC 0085 instead** — both documents are not conforming — which 0058’s own *Alternatives* named as the answer *“if a member of this family is ever found that no spelling can write back”*, and #84 part 1 is that member. **No longer open**, on the same ground as #81 to #84: a document with no tree rather than a hole in the rules |
| [#64](https://github.com/mindmapmarkdown/spec/issues/64) — a section's `label` can contain a line break and an ATX heading cannot carry one, so a setext heading spanning two lines has no canonical projection. Found 2026-10-02 | RFC 0067 ([#67](https://github.com/mindmapmarkdown/spec/pull/67)) — **Part 1**: a soft line break in a label is one space, because a soft break in a heading renders as one. **Part 2**: `S-8`, a section's label may not contain a line feed, which after Part 1 only a hard break can do | **Accepted 2026-10-29**, thirteen days late. The objection of 2026-10-22 was about the evidence, not the rule, and asked for one branch and three claims; `rfc/0067-on-accepted` is that branch and all three hold — the three refusals belong to RFC 0057 Part 1, ill-formed trees fall about 45% with the round trip failing nowhere, and #64’s document round-trips as `# Head more`. The third option that branch opened — narrow the fold to a `section` label only — is **not** taken, because RFC 0057 Part 1 is accepted the same day and the option existed only to protect #64 from its objection |
| [#74](https://github.com/mindmapmarkdown/spec/issues/74) — `E-5`'s indentation removal can turn a lazy continuation line into a block. `␣␣cont` then `␣␣␣␣- n3` is one paragraph; the recorded source loses two columns from the second line, and at two columns a list item interrupts a paragraph, so the projection lifts to a paragraph **and a node**. No canonical document exists for that tree. Found 2026-10-04 | RFC 0079 ([#79](https://github.com/mindmapmarkdown/spec/pull/79)) — `E-5` removes the **lesser** of what the first line gave up and what `P-4` will add. Three other answers were measured and all three fail: the container's column (RFC 0038's rejected alternative) takes 139 failures to 1,289; "as many as `P-4` will add" fixes this document and breaks a block quote attached across a container boundary; removing all leading whitespace is strictly worse | **Accepted 2026-10-29**, ten days late. The four candidates were re-ranked on `rfc/0079-on-accepted`, one branch differing in nothing else, with `MMD_E5=gave` reproducing the baseline exactly as the check on the switch. Counting every tree with no usable canonical document, **this answer is best on all three seeds and `pad` is worse than doing nothing**; the margin is a tenth of a percent, so the two documents that separate them decide it rather than the totals. The counterexample of 2026-10-12 stands as a scoping note: this rule answers #74’s document and not #74’s family, which RFC 0085 answers |
| [#71](https://github.com/mindmapmarkdown/spec/issues/71) — what an item's `label` is when its first block is not a paragraph. RFC 0043 named it and did not answer it. `-` then `␣␣---` took the label `---`, and `- ---` is itself a thematic break, so that tree had no canonical projection; `-` then `␣␣> q` lifted to a node *named* `> q`. Found 2026-10-03 | RFC 0072 ([#72](https://github.com/mindmapmarkdown/spec/pull/72)) — **Part 1**: only a paragraph can be a label, and any other first block is content. **Part 2**: `P-4` may not indent to four columns when the item begins with a blank line, where CommonMark reads four as code | **Accepted 2026-10-29**, twelve days late. Both grounds of the objection of 2026-10-22 were resolved the next day: `rfc/0072-on-accepted` measures this rule on the accepted rules alone, 222 tests passing, and [mindmapmd#17](https://github.com/mindmapmarkdown/mindmapmd/issues/17) is fixed from the columns the parser says list items open at rather than from a pattern for things that look like markers. The isolated branch also showed this rule widening RFC 0069’s scope while 0069 still holds |
| [#61](https://github.com/mindmapmarkdown/spec/issues/61) — an empty-labelled item whose content is a definition loses its children: `P-7`'s blank line before the content, plus the blank line before the child, leaves two in a row once the definition is read out, and two blank lines end the item. Found 2026-10-02 | RFC 0069 ([#69](https://github.com/mindmapmarkdown/spec/pull/69)) — the first `content` entry follows the marker directly when the label is empty **and** there are children. The same sentence without the second condition was written into RFC 0058 and withdrawn the same day: it fixed 27 documents and broke 81 | **Accepted 2026-10-22**, six days after its period ended ([#69](https://github.com/mindmapmarkdown/spec/pull/69)). The re-measurement its unresolved question asked for was run first: under RFC 0072 an empty label can carry a `block_quote` entry and a child, and it round-trips, so the rule holds where the table behind it no longer does. #61 leaves this list once the decision merges |
| [#81](https://github.com/mindmapmarkdown/spec/issues/81) — a lazy `=` at column 0 is paragraph text; projection writes it at the content column, where it underlines the paragraph, and the projection holds a heading inside an item. Fails on `main` today. RFC 0057 Part 1 extends it to labels. Found 2026-10-07 | **None** | **Not open** |
| [#82](https://github.com/mindmapmarkdown/spec/issues/82) — an ordered first child numbered other than 1, in a tight list, cannot interrupt its parent's label and is read into it. The case RFC 0039 handles between two lists, missing between a label and its children. Found 2026-10-07 | **None** | **Not open** |
| [#83](https://github.com/mindmapmarkdown/spec/issues/83) — an empty-labelled item's content is projected after `P-7`'s blank line, outside the item, and `P-4`'s indentation then counts from column 0. `-` ⏎ `>` ⏎ `␣␣> q` fails on `main` today; one member appears only with RFC 0058's revision. Found 2026-10-07 | **None** | **Not open** |
| [#84](https://github.com/mindmapmarkdown/spec/issues/84) — a definition can leave a label that is a list marker (`1) [x]:x` ⏎ `␣␣␣2)`), which fails on `main` today; and RFC 0058 moves a paragraph that had a blank line before it up against a definition, which breaks a document that round-trips without 0058. Found 2026-10-07 | **None** | **Not open.** RFC 0058 was **rejected 2026-10-29**, so part 2 round-trips again — measured that day on `rfc/0085-on-accepted`, canonical and stable. Part 1 is a document with no tree, which RFC 0085 makes non-conforming, and it is the member 0058 named as the condition for its own replacement |
| What 0.1.0 does with the documents in #74's family that have no answer — #81 to #84 and the #79 counterexample, which make §1.2.4 L1 unsatisfiable for documents §1.2.3 accepts. **Added 2026-10-15** | RFC 0085 ([#85](https://github.com/mindmapmarkdown/spec/pull/85)) — a document whose tree is not well-formed does not conform, and `S-7` lands | **Accepted 2026-10-29** — **on the day its own period ended**, the only one of the six decided on time. Every ill-formed tree becomes a non-conforming document and nothing else moves: 792 + 1559 = 2351 on seed 1234567, and the same equality on the other two. 770 real files, 8.4 MB, **nothing refused**, re-run that day both with RFC 0057 Part 1 and without it. **`S-7` lands with it**, after being deferred past 0.1.0 on 2026-10-02 |
| [#89](https://github.com/mindmapmarkdown/spec/issues/89) — `spec.md` says nothing about line endings, and a carriage return reaches `source`, where `P-8` forbids it. **186 of 770 real files — 24% — carry one**, and under RFC 0067 they crash the round trip, which is how the gap was found. Filed 2026-10-23, **added to this table 2026-10-29** | RFC [0091](rfcs/0091-line-endings.md) — `L-14`: a line ending is the three spellings CommonMark defines, lift records every one as a single line feed, and no `label` and no `source` may contain a carriage return. One sentence, at lift, adopting the definition of the parser underneath rather than writing another | **Accepted 2026-11-13**, by lazy consensus with no objection. Measured again on the day rather than quoted: of 784 real files, **103 are refused without the rule and none with it**, so it only widens what conforms. The drawback the RFC named did not survive the check — a code block's carriage return reaches no recorded string with the rule or without it, because `L-11` records that content as CommonMark defines it (measured 2026-11-10) — so the decision and `spec.md` state the cost as measured |

**As of 2026-10-13, four proposals are decided** — RFC 0039, RFC 0046, and that
day RFC 0048 and RFC 0051. **Five are open with periods**: RFC 0057 Parts 1 and 2
(Part 1 objected to on 2026-10-14; see the table) and RFC 0069 to 2026-10-16, RFC 0072 to 2026-10-17, and — **as of 2026-10-05** —
RFC 0079 and the revised RFC 0058 to 2026-10-19. One had no proposal when this
was written: [#74](https://github.com/mindmapmarkdown/spec/issues/74), found on
2026-10-04 and answered by RFC 0079 the day after.

**As of 2026-10-07, four more have no proposal:** #81, #82, #83 and #84, found
when the sweep's random numbers were fixed (see *Found on 2026-10-07* below). And
RFC 0079 answers #74's document but **not #74's family**. A member it does not
reach is recorded on [#79](https://github.com/mindmapmarkdown/spec/pull/79#issuecomment-6120870454).

**By the reasoning that made #74 hold the release, these do too.** #81's
paragraph case, #83's first two documents, #84's first document and the #79
counterexample each fail the round trip on `main`, with no open proposal merged.
Each is a conforming document today whose canonical projection lifts to a
different tree, so §1.2.4's L1 is unsatisfiable for it with or without `S-7`.
None has a proposal, so none can be decided by 2026-10-19.

**Decided 2026-10-15: 0.1.0 waits — for one rule, not for each of them.** The
alternative was to release on 2026-10-21 with these recorded as known defects. It
was turned down for three reasons. It would ship a MUST that no implementation can
meet for documents the specification accepts. It would break the rule at the top of
this table. And the first answer to any of them would then be Breaking, which means
a major version straight after the first release.

Waiting for each of them to be answered would tie the release to a search that has
not converged — the reason `S-7` was deferred on 2026-10-02. So the release waits
instead for RFC [0085](https://github.com/mindmapmarkdown/spec/pull/85), opened
the same day. It makes a document whose tree is not well-formed non-conforming,
which makes L1 hold by definition and lets `S-7` land. Every later answer to a
member of the family then extends what conforms, and that is Normative. Measured
over 747 real Markdown files, it turns none of them away in the 0.1.0
configuration.

**Update, 2026-11-13: #89 is answered, and nothing in the table above is open.**
RFC [0091](rfcs/0091-line-endings.md) is accepted and
`L-14` lands with it; see *Added* above. The corpus was measured again on the
day of the decision rather than quoted — 103 of 784 real files are refused
without the rule and none with it — and the drawback the RFC named did not
survive the check: a code block's carriage return reaches no recorded string
with the rule or without it, because `L-11` records that content as CommonMark
defines it. The decision records the cost as measured and `spec.md` states it
that way. What remains before the tag is the release edit itself, not a
question.

**The release followed 2026-10-29, and that date has now passed.** All six open
proposals were decided on it — RFC 0057 Parts 1 and 2, RFC 0067, RFC 0072, RFC
0079 and RFC 0085 accepted, RFC 0058 rejected — so no Normative question in the
table above is undecided except [#89](https://github.com/mindmapmarkdown/spec/issues/89), filed on 2026-10-23
and added to the table on the day of the decisions.

**What 0.1.0 now waits for is not a decision but an edit.** None of the accepted
rules is in `spec.md` yet: a decision accepts a rule, and a single landing pull
request writes the normative text, together with `S-7`, so that no rule lands
over a hole. After that, and after #89, the tag follows. Recorded plainly because
every earlier line in this section set a date and the dates kept moving; this one
names the work instead.

**Update, 2026-10-30: the edit is written.** All ten rules and `S-7` are in
`spec.md`; see *Changed* above. **0.1.0 now waits for [#89](https://github.com/mindmapmarkdown/spec/issues/89)
alone**, whose period ends 2026-11-13.

Two things the landing found, which no decision had reached. RFC
[0091](rfcs/0091-line-endings.md) had numbered its rule
`L-12`, which is RFC 0039's; it is `L-14` now, and the RFC records why rather
than being corrected quietly. And the reference implementation was missing RFC
0072 and RFC 0079 — the landing text has to be verified against an
implementation of the rules it states, and `main` refused two of the documents
those rules exist to accept
([mindmapmd#24](https://github.com/mindmapmarkdown/mindmapmd/pull/24)).

**Correction, the same day: #74 does hold the release, and the sentence that
first stood here said it did not.** That sentence was written on the assumption
that #74 only mattered to `S-7`. It does not. RFC 0038 Part 1 is already in
`spec.md`, so `␣␣cont` then `␣␣␣␣- n3` is a **conforming document today** whose
canonical projection lifts to a different tree — and §1.2.4 L1 requires of an L1
implementation that "lifting the canonical projection of a tree MUST yield that
same tree". With or without `S-7`, 0.1.0 would ship a conformance level that no
implementation can satisfy for a document the specification accepts.

Deferring `S-7` does not avoid that; it only changes which sentence is wrong.
With `S-7`, §2.4's claim that lift cannot produce an ill-formed tree is false of
that document. Without it, §1.2.4's L1 is unsatisfiable for it. **The only way
to have neither is to answer #74**, so the release follows its period and not
RFC 0072's.

**#74's period, set 2026-10-05: 2026-10-19.** RFC 0058's revision of the same day
restarts its period and ends on the same date, so the last two open periods close
together and the tag follows them rather than RFC 0072's 2026-10-17.

**The accepted rules do not all land at once.** RFC 0038 landed on its own and
has left this table; see *Changed* above. RFC 0039 and 0046 land together with
0051, 0057 and 0058, because until 0051 closes lift still produces a tree §2.4
rejects: with 0039 accepted, a conforming document whose ordered lists are
separated by a link reference definition lifts to a restart with nothing between
them, which `S-5` rejects. A specification that states a rule it breaks is worse
than one that waits a fortnight.

**Corrected 2026-10-30: 0058 is not among them**, having been rejected on
2026-10-29, and the list grew by four — 0067, 0069, 0072 and 0079 — plus 0085 and
`S-7`. The reasoning is unchanged and is what made it one pull request in the
end: by the time every hole had a decision, every rule was waiting on another.

**`S-7` is no longer in that list.** Its landing was deferred past 0.1.0 on
2026-10-02; see *Deferred past 0.1.0* below.

**The 2026-10-01 wording of that paragraph said `S-5` and `S-7` were "both false"
while definitions are dropped.** That was imprecise: `S-5` is the rule a dropped
definition violates, and `S-7` was blocked because the definition of well-formed
that contains it would then be false of a tree lift produces. The sequencing for
0039 is unchanged.

### Found on 2026-10-02 — four more holes under `S-7`, and how

A sweep over 40,000 generated documents, run against the reference
implementation with every accepted and proposed rule merged together, checking
each document's tree round trip and each tree against `S-7`. **Nine hundred
failed.**

| Cause | Count | Where it went |
|---|---|---|
| A block's starting column was taken from the parser, which reports the column of the paragraph a definition was removed from | 595 | **Not a specification gap.** Fixed in [mindmapmd#8](https://github.com/mindmapmarkdown/mindmapmd/pull/8), and again in [#10](https://github.com/mindmapmarkdown/mindmapmd/pull/10) for the opposite error — an *indented* definition made the reported column too large, and `␣␣[x]: /x` then `abcd` recorded the source `cd`, two characters silently dropped |
| A multi-line label below the top level | 305 | [#55](https://github.com/mindmapmarkdown/spec/issues/55), RFC 0057 Part 1 |
| A paragraph whose source reads as a list | 270 of the remainder after the first two were fixed or isolated | [#56](https://github.com/mindmapmarkdown/spec/issues/56), RFC 0058 |
| A recorded line ending in whitespace — `S-7` does **not** catch this one, because the tree round trip passes; the tree simply has no canonical projection | not in the 900 | [#59](https://github.com/mindmapmarkdown/spec/issues/59), RFC 0057 Part 2 |

RFC [0043](rfcs/0043-well-formed-round-trip.md)'s decision, written 2026-10-01,
said two holes blocked `S-7` and both were answered. It now carries a
**Correction** recording that there were four. Nothing in its reasoning changes:
`S-7` is the rule that finds these, and each one it found is a document that
silently lost its meaning before `S-7` existed to name the loss. What changes is
the confidence of "both are answered" — a rule stated over a round trip has a
search space, and the honest way to count its holes is to search it.

### Found on 2026-10-03 — the sweep had a blind spot

Two of the four fixes above were implementation bugs rather than gaps, and so was
the second arrangement of #56: commonmark.js leaves an **empty paragraph** behind
when a definition consumes a whole paragraph and the next line closes it, and
lift recorded a content entry for it whose `source` was the definition
([mindmapmd#11](https://github.com/mindmapmarkdown/mindmapmd/pull/11)).

Diagnosing that exposed something worse. **The sweep reported zero over 240,000
documents in a configuration where two defects were still live**, because its
generator could not put a construct inside a list item: every fragment that could
be a list item's first block existed only at column 0. A sweep that cannot reach
a known failure overstates what its zero means, and that zero was the most
load-bearing number in the week's work ([mindmapmd#12](https://github.com/mindmapmarkdown/mindmapmd/pull/12)).

With the generator fixed, the configuration where every open proposal lands
reported **136 ill-formed documents in 40,000** where it had reported none. All
136 are [#71](https://github.com/mindmapmarkdown/spec/issues/71) — the question RFC 0043 named and did not answer —
and RFC 0072 takes them to zero, and to zero over 300,000 documents across five
seeds.

### Found on 2026-10-05 — #74 answered, and the rule that was nearly wrong

[#74](https://github.com/mindmapmarkdown/spec/issues/74) is answered by RFC
[0079](https://github.com/mindmapmarkdown/spec/pull/79), and the first answer
written for it was wrong in a way only a second generator caught.

`E-5` removes, from each line of a content block after the first, as many columns
as **the block's first line gave up**; `P-4` puts back as many as **the node's
content column** says. The two agree for almost every document, and #74 is a
document where they do not: `␣␣cont` with `␣␣␣␣- n3` under it is one paragraph
attached to the root, which `P-4` does not indent, so the second line came back
at two columns where a list marker opens a list.

The repair that comes to mind — remove as many as `P-4` will add — was
prototyped, measured at 139 failures down to 46, and **it breaks a second
document**:

```markdown
- a
> q
> r
␣␣␣␣- n3
```

The block quote begins at column 0, outside the item, and `L-3` attaches it to
the item anyway, so `P-4` adds two columns to a block that gave up none. Take the
item's two off the continuation line and it comes back two columns past the
content column rather than four — the same failure from the opposite direction.
Attachment is not containment, and that is the whole of #74.

So `E-5` removes **the lesser of the two**. What makes this worth a paragraph in
a changelog is how close it came to shipping wrong: on the generator that found
#74, "as many as `P-4` will add" scores about 1 failure in 40,000, and against
the narrower generator the branch was first measured with it scores **27 where
`E-5` as it stands scores none**. One generator reported zero for a rule the
other showed to be broken. Two were needed to see it, and nothing but luck put
the second one in the loop.

The second arrangement of [#56](https://github.com/mindmapmarkdown/spec/issues/56)
fell with it. RFC 0058's rule keeps a paragraph adjacent to the definition it was
taken out of; adjacency is not enough, because a definition **ends** the
paragraph it came out of and the line below starts a block of its own unless it
cannot — `- a` opens a list, `=` underlines a setext heading and swallows the
definition with it. **RFC 0058 was revised the same day**: the line is also
indented four columns, the fewest at which no CommonMark block begins, so it can
only be the lazy continuation line it was. Its comment period restarts and ends
2026-10-19.

With #74's rule, 0058's revision and one lift bug
([mindmapmd#15](https://github.com/mindmapmarkdown/mindmapmd/pull/15) — `labelOf`
trusted a stale column where `linesOf` had been taught to measure one, so a label
`\-` was recorded as `-` and projection wrote a list marker), the 0.1.0
configuration reports **zero ill-formed documents over 240,000, across six
seeds**.

What that zero is worth is in *Deferred past 0.1.0* below, and it is less than it
looks.

### Found on 2026-10-07 — the sweep had not been searching what it said

The run asked for on 2026-10-05 was made. Before widening anything, the
configuration of 2026-10-05 was rebuilt and the zero re-measured. The three seeds
the records name (1234567, 20261005 and 7) reproduce it. **Seed 4 does not**: one
ill-formed document in 40,000, `-` ⏎ `>` ⏎ `␣␣> q`, now #83. Over eighteen
seeds the old sweep found that one document in 720,000.

Then the reason it found so little. **The sweep's random numbers were not random**
([mindmapmd#16](https://github.com/mindmapmarkdown/mindmapmd/pull/16)).
`rand()` multiplied a 31-bit state past 2^53, so the low bits were gone before
the mask, and `rand(n)` took `rng % n`, which is exactly those bits. Over a
million draws, `rand(2)` was 0 for 99.6% of them. As a result:

- the mutating generator added on 2026-10-04 ran on about **one document in 250**;
- documents had 1, 5 or 9 fragments, never "up to 12";
- the edit meant to indent a line outdented it;
- and the trailing-whitespace edit added a space, almost never a tab or a backslash.

**Every zero this sweep reported before 2026-10-07 was over that narrower space.**
That includes the zero over 300,000 documents on 2026-10-03 and the zero over
240,000 on 2026-10-05.

With the random numbers fixed, the same configuration, `S-7` active, 40,000
documents on each of the six seeds 1234567, 20261005, 7, 1, 2 and 3:

| Generator | Ill-formed, six seeds |
|---|---|
| the sweep as it was, both generators | 0 on these six (1 on seed 4) |
| `assembled` alone, fixed | **213** |
| `mutated` alone, fixed | **79** |
| `nested` — new, containers inside containers | **50,744** |

Nothing failed the round trip outright. Every failure is `S-7`. Most of
`nested`'s count is one **lift defect** in the RFC 0072 prototype: `- ***`, `- >`
and `1) ---` record the list marker as part of the content block's source. That is
an implementation bug, not a specification question, and a first attempt at a
fix was measured, made things worse, and was reverted. The specification
questions are #81 to #84 and the counterexample on #79.

Two of those findings are **against proposals in their comment periods**:

- **RFC 0079** answers #74's document. A sibling with the same mechanism —
  `- a` ⏎ ⏎ `␣b` ⏎ `␣␣␣␣- c` — fails with and without it.
- **RFC 0058's rule causes a failure.** It moves *every* paragraph that follows a
  definition in `content` up against it, including one written after a blank
  line, and `[x]:x` ⏎ ⏎ `[y]:>` ⏎ `-` then loses its definition (#84). Without
  0058 that document round-trips. One member of #83 likewise appears only with
  0058's revision of 2026-10-05.

Both periods end on 2026-10-19.

### The tail, and the decision taken on it

With the four fixes above in place the sweep goes from 900 failures to **27**,
and all 27 are [#61](https://github.com/mindmapmarkdown/spec/issues/61). Run against `main` rather than against the
open proposals, it reports 1,036 failures of 40,000 — #55 and
[#64](https://github.com/mindmapmarkdown/spec/issues/64) — and #64 is the one that showed a sentence written into
RFC 0057 that morning to be wrong, before its comment period had run a day. The
sweep is now
[`tools/sweep.mjs`](https://github.com/mindmapmarkdown/mindmapmd/blob/main/tools/sweep.mjs)
in the reference implementation, so the next person can run it rather than
rebuild it. A sentence answering it was written and
withdrawn the same day: writing an empty-labelled item's first content entry
below the marker fixed those 27 and broke 81 others, because a second content
block then lands inside the item and becomes its **label**.

That exchange names the real blocker. **`S-7` keeps running into the one question
RFC 0043 named and did not answer** — what an item's label is when its first
block is not a paragraph. #61 is that question reached from another direction,
and a rule about where blank lines go cannot settle it.

That exchange forced a choice, and on **2026-10-02 the maintainer took it:
`S-7`'s landing is deferred past 0.1.0.** See *Deferred past 0.1.0* below. The
rule stands — RFC 0043 is accepted and is not reopened — and what is deferred is
writing it into `spec.md`.

The alternative was to hold the tag until the family is closed. It was rejected
because the family's size is not known: the sweep has turned up a new shape on
every day it has been run, and **#64 shows the family is not even `S-7`'s** — a
well-formed tree with no canonical projection, like #45 and #59, which blocks the
release whichever way `S-7` goes — and it is now answered by RFC 0067, which
records a soft line break in a label as a space because that is what a renderer
shows, and refuses the hard-break remainder with `S-8`. A release date that depends on an unfinished
search is not a date.

Neither option moved the date much. RFC 0057 and RFC 0058 run to 2026-10-16
either way, because each fixes documents that lose their meaning with or without
`S-7`; the rules land on 2026-10-17 and the tag follows on 2026-10-18. What the
deferral buys is not time but **certainty**.

### Where the rules came from

Both external contributions this project has had are on the same question, and
both changed it.

The first was a **report**: asked on the Obsidian forum whether anyone writes
files that open with `---` as a rule, a reader answered that he writes every
note that way. RFC 0037 had proposed keeping `L-10` on the grounds that the
shape was hypothetical, and was **rejected** on 2026-09-28 because it is not.

The second was a **citation**, from [@Vituartzz](https://github.com/markmap/markmap/discussions/363) on markmap discussion
[#363](https://github.com/markmap/markmap/discussions/363) on 2026-10-01, and it is the more useful of the two. Pandoc's
manual ([§8.10.2](https://pandoc.org/demo/example33/8.10-metadata-blocks.html))
says:

> A YAML metadata block is a valid YAML object, delimited by a line of three
> hyphens (`---`) at the top and a line of three hyphens (`---`) or three dots
> (`...`) at the bottom. **The initial line `---` must not be followed by a blank
> line.**

That last sentence is RFC 0048's rule. The RFC's *Prior art* table had three
rows — Jekyll, gray-matter, Hugo — and concluded that the rule was stricter than
every tool examined; **that conclusion was the weakest part of the proposal**,
because a specification inventing a condition no implementation has is usually
wrong. It now reads the other way round.

The same reply proposed Pandoc's other half, requiring the block to parse as a
YAML object. It is rejected — deciding that needs a YAML parser, and §1.1.2
keeps this specification out of owning a metadata format — but the rejection is
now written with the measurement that shows **§1.2.4 L0 prefers the other answer
for one shape**, and the residual is RFC 0048's unresolved question 3 rather than
nothing. `L-10` is not parsing the block in 0.1.0, and what that costs is
written down.

Neither contribution came from someone building an implementation, which is
what [`GOVERNANCE.md` §5](GOVERNANCE.md#5-phase-transitions) counts toward Phase 1.
Both changed the specification anyway, and the second changed how confident the
project is entitled to be about a rule it had already written.

### The two proposals this project has turned down

RFC 0037 and RFC 0058, and the two were turned down for opposite reasons.

**RFC 0037 was turned down by a report.** It argued that a document opening with
`---` and carrying a later `---` was a hypothetical shape, and a reader answered
that he writes every note that way. The argument was about the world, and someone
who lives in it said otherwise.

**RFC 0058 was turned down by a measurement, on 2026-10-29.** Nobody said its
rule was wrong. [#84](https://github.com/mindmapmarkdown/spec/issues/84) part 2,
filed while its period was open, showed the rule breaking a document that
round-trips without it, and the reason no amendment followed is that the tree does
not record what the amendment would have had to ask. The rule bought two documents
and cost one, and neither shape occurs in 770 real files.

The useful difference is what each rejection left behind. RFC 0037's left a
replacement, RFC 0048, which a second reader then improved. RFC 0058's left **no
replacement and no gap**: RFC 0085 covers #56 by refusing the two documents, and
0058's own *Alternatives* section had already named that outcome as the answer
*"if a member of this family is ever found that no spelling can write back"*. A
proposal that writes down the condition for its own replacement is easier to
reject well, and that sentence is the reason this decision took one day rather
than another fortnight.

Both files keep their full text, their measurements and their `Rejected` status.
A rejected proposal that is deleted cannot be argued with later.

### Deferred past 0.1.0 — both deferrals were withdrawn

**Nothing is deferred out of 0.1.0.** Two things were, and both are in the
release: `S-7` (withdrawn 2026-10-30, below) and
[#40](https://github.com/mindmapmarkdown/spec/issues/40) (withdrawn 2026-09-29,
at the end of this section). The record of each deferral stands as written,
because the reasons for deferring were the reasons the questions got answered.

**`S-7` — RFC [0043](rfcs/0043-well-formed-round-trip.md)'s rule. Deferred
2026-10-02.** The RFC is accepted and stays accepted; what is deferred is writing
the rule into `spec.md`, which moves it to 0.2.0.

Why, in the order the reasons matter:

1. **§2.4 would state a claim the specification breaks.** `S-7` comes with "lift
   cannot produce a tree that is not well-formed", and four documents that do
   exactly that were found on 2026-10-02 after the decision said there were two.
   **Updated the same evening:** #61 was answered by RFC 0069
   ([#69](https://github.com/mindmapmarkdown/spec/pull/69)) — the sentence that failed earlier in the day, with the
   second condition it was missing — and the claim is still false, of the second
   arrangement of [#56](https://github.com/mindmapmarkdown/spec/issues/56). A paragraph whose source is exactly a
   link reference definition becomes one when it is written with a blank line
   after it, and no spelling has been found that avoids it. It is all 298
   failures the 0.1.0 configuration still has.
2. **The remaining question is a different one.** #61 is the open question RFC
   0043 named and did not answer — what an item's label is when its first block
   is not a paragraph — reached from another direction. `S-7` cannot be made true
   by rules about blank lines; it needs that question answered first, and that is
   a design problem, not a fortnight's drafting.
3. **The date would depend on a search.** `tools/sweep.mjs` has found a new shape
   on every day it has been run. Holding a release until a search stops finding
   things is not a schedule.

**What is not deferred.** Every rule the sweep's findings produced lands in
0.1.0, because each fixes a document that silently loses its meaning whether or
not `S-7` exists to name the loss: RFC 0039, 0046, 0048, 0051, 0057 and 0058.
`S-7` is the rule that *finds* such documents; it is not what fixes them.

**What this costs.** §2.4 stays as it is: a tree can be well-formed by shape and
still project to a document that lifts to something else. An L2 implementation
diffing trees can therefore still be surprised, and the specification has no
sentence to point at. That is the state 0.1.0 ships in, said plainly rather than
left to be discovered.

**What has to happen before it lands in 0.2.0.** #61 answered, the label question
behind it answered, and `tools/sweep.mjs` reporting zero over a run large enough
to mean something — stated as a condition now, so that the next person does not
have to argue for it.

**Update, 2026-10-03: all three are now in hand, and none is decided.** #61 is
answered by RFC 0069, the label question by RFC [0072](https://github.com/mindmapmarkdown/spec/pull/72)
([#71](https://github.com/mindmapmarkdown/spec/issues/71)), and with both prototyped the sweep reported zero over
300,000 documents across five seeds with `S-7` active. On the strength of that,
withdrawing this deferral was recommended for 2026-10-17 — **with a trigger
attached**: if a broadened sweep found a seventh shape before then, the deferral
would stand.

**Update, 2026-10-04: it did, so the deferral stands.** The sweep's generator was
widened on purpose — 79 fragments instead of 34, twelve per document instead of
six, a second generator that mutates conformance-suite documents, and failures
shrunk before they are printed ([mindmapmd#13](https://github.com/mindmapmarkdown/mindmapmd/pull/13)). On the identical
configuration, identical seed and count:

| Generator | Ill-formed in 40,000 |
|---|---|
| the narrow one | **0** |
| the wider one | **139** |

All 139 are [#74](https://github.com/mindmapmarkdown/spec/issues/74), and it has no proposal. **The question
pencilled in for 2026-10-17 is therefore answered in advance, against the
recommendation made the day before**, which is what the trigger was for: a
release date should not depend on how hard anyone happened to look.

What this says about the three conditions is that the third was never a
threshold a single run could clear. It is restated: the sweep reporting zero
**on a generator that has stopped finding new shapes when it is widened**. Twice
in three days, widening it found something; until that stops being true, zero
means the generator and not the specification.

**Update, 2026-10-05: the 139 are answered, and the third condition is still not
tested.** #74 has a proposal — RFC [0079](https://github.com/mindmapmarkdown/spec/pull/79) —
and with it, the revision to RFC 0058 and
[mindmapmd#15](https://github.com/mindmapmarkdown/mindmapmd/pull/15), the sweep
reports zero over 240,000 documents across six seeds with `S-7` active.

That is zero on **the same generator as 2026-10-04**. The condition as restated
that day asks for zero on a generator that has stopped finding new shapes when it
is widened, and the generator has not been widened since. So the first two
conditions are in hand and awaiting decisions — #61 by RFC 0069, the label
question by RFC 0072 — and the third is untested, not met.

**What has to happen, and by when.** Widen `tools/sweep.mjs` again and run it on
the full configuration, before the last of the open comment periods ends on
**2026-10-19**. If it finds a new shape, the deferral stands and 0.1.0 ships with
§2.4 as it is. If it does not, withdrawing the deferral goes to the maintainer
with the 2026-10-19 decisions. The recommendation is not made here, because
making it before the run is what the trigger of 2026-10-03 was added to prevent.

There is a reason to expect it may find something. Both defects found on
2026-10-05 were found by *changing* the configuration rather than by widening the
generator: one by prototyping a rule and measuring it, one by running the same
sweep against a second generator. Two of the week's shapes were reached that
way, and that is not a direction the sweep searches at all.

**Update, 2026-10-07: the run was made, and it found new shapes. The deferral
stands.** The sweep was widened with a third generator, and its random numbers
were fixed, which widened the first two more than anything since they were
written (see *Found on 2026-10-07* above). On the full configuration it found
new specification questions, #81 to #84, and a member of #74's family that RFC
0079 does not reach. That is the outcome the condition of 2026-10-04 named. So
withdrawing the deferral does not go to the 2026-10-19 decisions, and 0.1.0's
§2.4 stays as it is.

The condition itself stands as restated. Twice more it has been shown that one
generator's zero describes the generator, and the second time the generator was
not even searching the space its output described.

**Update, 2026-10-15: RFC [0085](https://github.com/mindmapmarkdown/spec/pull/85)
proposes to withdraw this deferral by removing the reason for the third
condition.** That condition existed because §2.4 *claimed* that lift never
produces a tree `S-7` rejects. RFC 0085 makes such a document non-conforming, so
the claim becomes a definition, and a new shape is a document without a tree yet
rather than a defect in `spec.md`. If 0085 is accepted, `S-7` lands in 0.1.0 once
#61 (RFC 0069) and the label question (RFC 0072) are answered. If it is not, this
deferral stands as it is.

**Update, 2026-10-30: the deferral is withdrawn and `S-7` has landed in 0.1.0.**
RFC 0085 was accepted on 2026-10-29, and with it RFC 0069 and RFC 0072, so all
three conditions are met or retired: #61 answered, the label question answered,
and the third condition removed rather than cleared — under §1.2.3's third
condition a new shape is a document that does not conform yet, not a sentence in
`spec.md` that is false. `S-7` is in §2.4 as RFC 0043 accepted it, together with
that RFC's three amendments to §1.2.4 L1.

What *is* still true is the thing that condition protected. Over three seeds and
120,000 generated documents on the configuration that carries every landed rule,
the sweep reports **zero** ill-formed trees, zero with no canonical projection
and zero broken round trips — and between 2,435 and 2,480 documents per seed that
do not conform. That second number is not a defect count. It is the family §1.2.3
now turns away, and each member is a candidate for a later rule that gives it a
tree.

---

#40 was deferred here on 2026-09-15 — the issue had several credible designs,
each with a cost, and choosing one in the time left would have meant choosing
without a comment period able to test it. **The deferral was withdrawn on
2026-09-29**, when accepting RFC 0039 made the same defect produce a tree no
implementation may project. Releasing over that is not a decision anyone can
write down as acceptable, so it moved into the table above.

### Process notes

Three changes above landed without the comment period [`GOVERNANCE.md`
§3](GOVERNANCE.md#3-classes-of-change) sets for their class.

| Change | Required | What happened |
|---|---|---|
| RFC [0016](rfcs/0016-remove-node-identity.md), Normative | 14 days, ending 2026-08-27 | Decision written and merged **2026-08-26**, one day early. Recorded in the RFC's own `Correction` section |
| `P-10` ([#25](https://github.com/mindmapmarkdown/spec/pull/25)), Clarifying | 3-day comment period | Opened and merged the same day, **five minutes apart** |
| Canonical examples ([#30](https://github.com/mindmapmarkdown/spec/pull/30)), Clarifying | 3 days, ending 2026-08-29 | Opened and merged **four minutes apart** |

After the third, the fix was a mechanism rather than a fourth promise: the
comment period goes in the pull request **title**, and a change whose period is
open is not called ready
([#31](https://github.com/mindmapmarkdown/spec/pull/31)). RFC
[0022](rfcs/0022-front-matter-root-content.md) is the first decision here whose
period ran in full — 2026-08-26 to 2026-09-09, decided 2026-09-11.

None of them could have changed anything. There were no participants and no
objection at any point, so no comment could have arrived in the time that was
skipped.

**That is why nothing was lost. It is not a reason for the periods to be
optional.** If silence makes a 3-day period pointless it makes a 14-day one
pointless too, and a 14-day period on RFC
[0022](rfcs/0022-front-matter-root-content.md) was, when this was written, the
binding constraint on 0.1.0. A project whose case against OPML is that its process was
never written down cannot leave its own departures from that process unwritten.

Three is a pattern rather than three accidents, and the cause is not
carelessness. **A comment period had no mechanism.** The date lived in a pull
request body, and the merge button does not read pull request bodies. Every one
of these was merged within minutes of being told the checks were green — which
is the correct response to *checks are green*, and the wrong one to *this change
has a period*, and nothing distinguished the two.

What changes is the mechanism, not the resolve:

- **A pull request under a comment period says so in its title**, as
  `[merge on YYYY-MM-DD]`, where it is read at the moment of merging rather than
  four screens above it.
- **Nothing else is signalled as ready.** A change with a period open is
  described as waiting, never as ready to merge.

The rule in §3 is unchanged. Amending it would need an RFC (§9) and would mean
writing down that a period is optional in Phase 0 — which is the reasoning that
would also excuse skipping the fourteen days on RFC
[0022](rfcs/0022-front-matter-root-content.md), which was then the one holding
0.1.0.

### The deviation then reversed direction

The mechanism above fixed merging too early. On 2026-10-22 the opposite was
found: **six decisions were overdue, by two to six days.**

| Proposal | Period ended | Recorded | What happened |
|---|---|---|---|
| RFC 0069 ([#69](https://github.com/mindmapmarkdown/spec/pull/69)) | 2026-10-16 | 2026-10-22 | Accepted, six days late. Nothing was raised in those six days |
| RFC 0067 ([#67](https://github.com/mindmapmarkdown/spec/pull/67)) | 2026-10-16 | 2026-10-22 | Held, six days late, on a new objection: measured only together with RFC 0057 Part 1 |
| RFC 0057 Part 2 ([#57](https://github.com/mindmapmarkdown/spec/pull/57)) | 2026-10-16 | 2026-10-22 | Held, six days late, for the same reason |
| RFC 0072 ([#72](https://github.com/mindmapmarkdown/spec/pull/72)) | 2026-10-17 | 2026-10-22 | Held, five days late, same reason plus [mindmapmd#17](https://github.com/mindmapmarkdown/mindmapmd/issues/17) |
| RFC 0058 ([#58](https://github.com/mindmapmarkdown/spec/pull/58)) | 2026-10-19 | 2026-10-22 | Held, three days late: [#84](https://github.com/mindmapmarkdown/spec/issues/84) part 2 was unanswered the whole time |
| RFC 0079 ([#79](https://github.com/mindmapmarkdown/spec/pull/79)) | 2026-10-19 | 2026-10-22 | Held, three days late, same stack |

**Nothing was lost here either, and again that is luck rather than process.** Had
anything arrived on 2026-10-17 it would have arrived after a date the project had
published as the decision date, into a decision nobody was writing.

The honest reading is that the title mechanism solved half the problem. A title
saying `[merge on 2026-10-16]` stops a merge on the 15th; it says nothing on the
22nd, because a date in the past reads exactly like a date that has been handled.
Five of the six titles above still said `[merge on …]` with a past date when this
was written.

**What the lateness cost was not time.** It was that five of the six could not be
decided when they were finally looked at: four are measured on a stack carrying
RFC 0057 Part 1, which is objected to, and one is contradicted by an issue filed
while its period was open. A decision written on the day the period ended would
have found the same thing — but it would have found it on 2026-10-16, with
thirteen days of the next period still to run rather than seven.

---

*This document is licensed under
[CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/). See
[`LICENSE`](LICENSE) for the licensing of this repository as a whole.*
