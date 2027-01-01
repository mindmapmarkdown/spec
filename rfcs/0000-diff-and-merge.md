# RFC 0000: Difference and merge

**Translations** — [한국어](ko/0000-diff-and-merge.md). This English text is
the authoritative one; a translation is a reading aid and carries no
normative force, and the decision recorded below is made against this file.

| | |
|---|---|
| **Status** | Draft |
| **Class** | Normative |
| **Author(s)** | `정제영 <ok@baro.pro>` |
| **Created** | 2027-01-01 |
| **Comment period ends** | 2027-01-15 |
| **Discussion** | <https://github.com/mindmapmarkdown/spec/pull/136> |
| **Supersedes** | — |
| **Superseded by** | — |

## Summary

A new Chapter 4 states the first two operations §1.2.4 L2 requires — diff and
merge — as **properties rather than as an algorithm**. It adds a way to address
a node of one tree at one moment (a **position**), a closed vocabulary of five
**operations**, the soundness property that makes a difference checkable
(applying it to the first tree yields the second, under E-7), four requirements
on a merge, and an encoding for the suite so that all of it can be tested. It
does **not** specify how an implementation decides which node of one tree
corresponds to which node of another, and it states that two implementations
are not required to produce the same difference from the same pair of trees.

## Motivation

**L2 cannot be claimed.** §1.2.4 lists three operations at L2. Chapter 3 wrote
the third. The first two have no rules at all, and the level's own informative
text says so: *"the rules for making it are not yet written."* An implementation
that claimed L2 today would be claiming something this specification does not
define, which is the undecidable conformance §1.4.3 forbids. That
section requires of every normative requirement

> at least one example giving an input and the exact expected result, from
> which the conformance suite is generated

and adds that a requirement whose test cannot be written down *"is a preference
and belongs in this section or in an RFC, not in a normative one"*. Diff and
merge are named in a normative section, have no example, and have no test. They
are preferences sitting inside a conformance level.

**It is the last open normative question.** As of 0.2.0 the specification has no
other: 23 RFCs, 21 accepted, 2 rejected, none in a comment period. VERSIONING.md
§5 condition 1 for 1.0 is *"no open Normative question"*, and this is the one
that is open. Condition 2 — every rule tested or its absence explained — cannot
be assessed for a chapter that does not exist.

**The reference implementation is stuck at L1 for this reason and no other.**
`mindmapmd` passes 58 of 58 examples and 42 of 42 byte-identity cases. A diff
written for it today could not be said to conform or not to conform, because
there is nothing to compare it against — and under §4 of VERSIONING.md a claim
names a level *and a version*, so "L2, informally" is not a claim this project
accepts.

**What is not the motivation.** Nobody has reported a defect. No document fails
to round-trip for want of this chapter, and L0 and L1 are untouched by it. The
honest statement is that a level this specification defines has two thirds of
its requirements missing, and that a standard which names an operation and then
declines to say what it is has made a promise it cannot keep. That is
sufficient, and dressing it as a defect report would be a worse argument.

### What the ground work already settled

[`docs/l2-correspondence.md`](../docs/l2-correspondence.md) is an informative
exploration of exactly this problem. It measured three matching strategies over
this repository's own files and reached three findings this RFC takes as given.

**Path matching is unsound.** On a mid-tree insertion it matched 22 nodes of 52
onto a *different* node — a merge built on it would apply one side's edit to the
wrong node and report no conflict.

**No simple strategy is right.** Each of the three measured is best at precisely
what another is worst at, and their measured ordering changes with the corpus.
That is the signature of a tuning parameter, not of a standard.

**L2 never required two implementations to agree.** §1.2.4's determinism clause
— *"in the same process and in any other conforming implementation"* — is L1's,
and the words *"Both operations"* scope it to lift and canonical projection.
L2's cumulative obligation carries that clause for those two operations and does
not extend it to diff and merge.

The exploration's recommendation was **(b) now, (c) next, (a) not at all**:
specify the properties now, specify correspondence as exchangeable data next,
and never put a matching algorithm with a similarity constant in the
specification. This RFC is (b).

## Detailed design

### The move this RFC makes

Two distinctions carry the whole proposal.

**Addressing is not matching.** `docs/l2-correspondence.md` §5 showed that a
path — a sequence of child indices — is unsound as a *matching* key, because
inserting one child shifts the index of every later sibling and of everything
below them. That finding is about deciding *which node of A is which node of B*.
It says nothing about naming a node of **one** tree at **one** moment. A diff is
an ordered sequence applied in order, and each operation reads its positions
against the tree as it stands when that operation is applied; nothing is matched
across trees, so nothing shifts under anyone's feet. Every patch program works
this way, and is sound for exactly this reason. This RFC therefore uses paths as
the addressing mechanism and does not use them — or anything else — as a
matching key.

**A property is not an algorithm.** What makes a difference checkable is that
applying it to the first tree yields the second. That property is exact, and it
holds of *every* correct difference, of which there are many. Requiring a
particular one would require a matcher, a similarity constant, and a tie-break
order in the specification — and §5 of the exploration is the argument against
putting a tuning parameter in a standard.

Together they answer the first of the six questions
`docs/l2-correspondence.md` §7 leaves for this RFC: **L2's silence on
inter-implementation agreement is deliberate**, and this RFC makes it explicit
rather than closing it.

### Chapter 4, the preamble

The chapter is titled **Difference and merge** and opens as Chapter 3 does, with
what it fixes and which of §1.2.4's operations it states.

*(Informative)* Chapter 2 fixes which tree a document denotes. Chapter 3 fixes
what one node of a tree is when it is handed over on its own. This chapter
fixes what it means for two trees to differ, and what an implementation is
required to do when it is given three. It states the first two of the three
operations §1.2.4 L2 requires.

*(Informative)* Rules in this chapter are labelled **D**, for difference. The
labels are stable and may be cited.

*(Informative)* This chapter does not say how an implementation decides which
node of one tree corresponds to which node of another, and nothing in it
requires two implementations to make that decision the same way. §4.2.1 says
why.

### Chapter 4, §4.1 — positions and operations

**D-1.** A **position** is a finite, possibly empty, sequence of non-negative
integers. The empty position addresses a tree's root. The position *p* · *i*
addresses the element at zero-based index *i* of the `children` of the node
*p* addresses, and addresses no node if *p* addresses none or *i* is not an
index of that sequence.

*(Informative)* A position is not an identity (§1.1.2). It addresses a node of
one tree at one point in one operation sequence, and says nothing about any
node of any other tree. The distinction matters because a path used as a
*matching* key is unsound — inserting a node shifts the index of every later
sibling — while a path read against the tree an operation is applied to cannot
be stale, because there is no other tree for it to be stale with respect to.

**D-2.** An **operation** is exactly one of the following five forms, and an
implementation MUST NOT produce any other.

- **insert** *p*, *i*, *n* — inserts the node *n*, with its own descendants,
  at index *i* of the `children` of the node *p* addresses. *i* MUST satisfy
  0 ≤ *i* ≤ the length of that sequence.
- **delete** *p* — removes the node *p* addresses, with its descendants.
  *p* MUST NOT be empty.
- **move** *p*, *q*, *i* — removes the node *p* addresses, with its
  descendants, and then inserts it at index *i* of the `children` of the node
  *q* addresses **in the tree that removal produces**. *p* MUST NOT be empty.
- **set** *p*, *m*, *v* — gives member *m* of the node *p* addresses the value
  *v*, adding the member if it is absent. *m* MUST be one of `kind`, `label`,
  `ordinal`, `delimiter`, `content`. *p* MUST NOT be empty unless *m* is
  `content`.
- **unset** *p*, *m* — removes member *m* from the node *p* addresses. *m*
  MUST be `ordinal` or `delimiter`, and *p* MUST NOT be empty.

**D-3.** A **difference** is a finite, possibly empty, sequence of operations.
Applying it to a tree applies each operation in order: the first to that tree,
and each later one to the tree its predecessor produced. Every position an
operation names is read against the tree that operation is applied to.

**D-4.** An operation is **applicable** to a tree when every position it names
addresses a node of that tree and every constraint D-2 places on it holds. A
difference is applicable to a tree when each of its operations is applicable
to the tree it is applied to. An implementation MUST NOT produce a difference
that is not applicable to the tree it is a difference from.

**D-5.** A tree that an operation produces is not required to be well-formed
(§2.4). S-3 reaches a tree an implementation is handed or projects; it does
not reach a tree an operation sequence passes through.

### §4.2 — difference

**D-6.** A difference **from** a well-formed tree *A* **to** a well-formed
tree *B* is a difference that is applicable to *A* and whose application to
*A* yields a tree equal to *B* under E-7.

**D-7.** An L2 implementation MUST produce a difference from any well-formed
tree to any other well-formed tree.

**D-8.** An L2 implementation's difference MUST be deterministic within that
implementation: the same ordered pair of trees MUST yield the same difference
in the same process. Two conforming implementations are **not** required to
produce the same difference from the same pair of trees. §1.2.4 L1's
requirement that the same input produce the same output *"in any other
conforming implementation"* is scoped by its own wording to lift and canonical
projection, and does not extend to this chapter.

### §4.3 — merge

**D-9.** A **merge** takes an ordered triple of well-formed trees — *base*,
*ours*, *theirs* — and produces either a **merged tree** or a **conflict
report**. An L2 implementation MUST produce one of the two for every such
triple.

**D-10.** A merged tree MUST be well-formed.

**D-11.** A conflict report MUST name at least one node. Each node it names
MUST be named by a position (D-1) together with which of *base*, *ours*, and
*theirs* that position is read against, and that position MUST address a node
of the tree it is read against.

**D-12.** For every triple of well-formed trees, under E-7 equality:

- if *ours* equals *base*, the merge MUST produce *theirs* as a merged tree;
- if *theirs* equals *base*, it MUST produce *ours* as a merged tree;
- if *ours* equals *theirs*, it MUST produce that tree as a merged tree.

**D-13.** The merge of (*base*, *ours*, *theirs*) and the merge of (*base*,
*theirs*, *ours*) MUST either both produce a merged tree or both produce a
conflict report. Their merged trees are not required to be equal.

### §4.4 — the encoding the examples use

§2.6 already faces this problem for trees and answers it in one sentence: an
example has to state its expected result *in something*, and whatever that
notation is, it has to be specified. A difference is in the same position, and
gets the same answer and the same disclaimer — **this is a test fixture encoding
and nothing more.** It is not an interchange format, and RFC 0016's removal of
node identity is not being undone by it.

**D-14.** A position (D-1) MUST be encoded as a JSON array of non-negative
integers. The empty array is the root.

**D-15.** An operation MUST be encoded as a JSON object whose `op` member is one
of the strings `insert`, `delete`, `move`, `set`, `unset`, together with exactly
the other members its form requires and no others:

| `op` | members |
|---|---|
| `insert` | `at`, `index`, `node` |
| `delete` | `at` |
| `move` | `from`, `to`, `index` |
| `set` | `at`, `member`, `value` |
| `unset` | `at`, `member` |

**D-16.** `at`, `from`, and `to` MUST be positions; `index` MUST be a JSON
number that is a non-negative integer; `node` MUST be a node object as E-2 says;
`member` MUST be one of the member names D-2 permits for that operation; and
`value` MUST be the value the named member takes in an encoded tree (E-3, E-4,
E-5, E-9).

**D-17.** A difference MUST be encoded as a JSON array of operation objects, in
the order they are applied.

### Three new example kinds, and no rule for them

§2.6 settled this once already, and the reasoning is quoted rather than
repeated: no E-rule was added for `example non-conforming` or
`example not-well-formed`, because *"the example syntax itself — the `example`
info string, the `.` separator, `→` and `␛` — has never been normative here
for the bare kind either"*, and making one kind normative while another is not
*"would put the suite's own format in two registers."* The three kinds below get
the same treatment: they are described informatively in Chapter 4, specified in
`tools/extract-examples.mjs`, and documented in `CONTRIBUTING.md` §6.

| info string | before the `.` | after it | what it tests |
|---|---|---|---|
| `example diff` | a tree | a tree | D-6 — the implementation's own difference, applied, reaches the second tree |
| `example apply` | `{"tree":…,"diff":…}` | a tree | D-3 — application, exactly |
| `example merge` | `{"base":…,"ours":…,"theirs":…}` | a tree | D-12 — the three laws |

D-14 to D-17 are normative because they are the *difference* encoding, which is
the counterpart of §2.6's tree encoding and not of its fence syntax. An
`example apply` case cannot state a difference without them.

### The worked examples

Nine. The first three give a pair of trees and test the property D-6 states;
the next four give a difference and a tree and test the application D-3 defines
exactly; the last two test D-12's laws.

A rename, which the measured LCS strategy is worst at and path matching is best
at — and which this chapter makes no claim about either way:

````example diff
{"content":[],"children":[
  {"kind":"section","label":"a","content":[],"children":[
    {"kind":"section","label":"b","content":[],"children":[]}]}]}
.
{"content":[],"children":[
  {"kind":"section","label":"x","content":[],"children":[
    {"kind":"section","label":"b","content":[],"children":[]}]}]}
````

An insertion at the front, which path matching finds nothing at all on:

````example diff
{"content":[],"children":[
  {"kind":"section","label":"a","content":[],"children":[]},
  {"kind":"section","label":"b","content":[],"children":[]}]}
.
{"content":[],"children":[
  {"kind":"section","label":"z","content":[],"children":[]},
  {"kind":"section","label":"a","content":[],"children":[]},
  {"kind":"section","label":"b","content":[],"children":[]}]}
````

A subtree moved to another parent, which only equal-subtree matching follows:

````example diff
{"content":[],"children":[
  {"kind":"section","label":"a","content":[],"children":[
    {"kind":"section","label":"c","content":[],"children":[]}]},
  {"kind":"section","label":"b","content":[],"children":[]}]}
.
{"content":[],"children":[
  {"kind":"section","label":"a","content":[],"children":[]},
  {"kind":"section","label":"b","content":[],"children":[
    {"kind":"section","label":"c","content":[],"children":[]}]}]}
````

Application is exact, and the four that follow pin it. An insertion at the
front, as an operation:

````example apply
{"tree":{"content":[],"children":[
   {"kind":"section","label":"a","content":[],"children":[]},
   {"kind":"section","label":"b","content":[],"children":[]}]},
 "diff":[{"op":"insert","at":[],"index":0,
   "node":{"kind":"section","label":"z","content":[],"children":[]}}]}
.
{"content":[],"children":[
  {"kind":"section","label":"z","content":[],"children":[]},
  {"kind":"section","label":"a","content":[],"children":[]},
  {"kind":"section","label":"b","content":[],"children":[]}]}
````

**A move's index counts after the removal**, which is the one place D-2 can be
read two ways. Moving the first of three siblings to index 2 puts it last; had
the index counted in the tree before the removal, it would put it second:

````example apply
{"tree":{"content":[],"children":[
   {"kind":"section","label":"a","content":[],"children":[]},
   {"kind":"section","label":"b","content":[],"children":[]},
   {"kind":"section","label":"c","content":[],"children":[]}]},
 "diff":[{"op":"move","from":[0],"to":[],"index":2}]}
.
{"content":[],"children":[
  {"kind":"section","label":"b","content":[],"children":[]},
  {"kind":"section","label":"c","content":[],"children":[]},
  {"kind":"section","label":"a","content":[],"children":[]}]}
````

**An intermediate tree that is not well-formed**, which D-5 permits. After the
first operation a `section` has an `item` ancestor, which S-1 forbids; the
second operation removes the violation, and only the final tree is required to
be anything:

````example apply
{"tree":{"content":[],"children":[
   {"kind":"section","label":"a","content":[],"children":[
     {"kind":"item","label":"b","content":[],"children":[]}]}]},
 "diff":[
   {"op":"insert","at":[0,0],"index":0,
    "node":{"kind":"section","label":"z","content":[],"children":[]}},
   {"op":"set","at":[0,0],"member":"kind","value":"section"}]}
.
{"content":[],"children":[
  {"kind":"section","label":"a","content":[],"children":[
    {"kind":"section","label":"b","content":[],"children":[
      {"kind":"section","label":"z","content":[],"children":[]}]}]}]}
````

**`unset` is how an ordered item becomes a bullet.** E-2 gives such an item six
members and a bullet four, so the change removes two of them rather than setting
them to anything. The tree between the two operations carries a `delimiter`
without an `ordinal`, which S-6 forbids and D-5 permits:

````example apply
{"tree":{"content":[],"children":[
   {"kind":"item","label":"a","ordinal":1,"delimiter":".","content":[],
    "children":[]}]},
 "diff":[{"op":"unset","at":[0],"member":"ordinal"},
         {"op":"unset","at":[0],"member":"delimiter"}]}
.
{"content":[],"children":[
  {"kind":"item","label":"a","content":[],"children":[]}]}
````

D-12's first law — one side did nothing, so the merge is the other side:

````example merge
{"base":{"content":[],"children":[
   {"kind":"section","label":"a","content":[],"children":[]}]},
 "ours":{"content":[],"children":[
   {"kind":"section","label":"a","content":[],"children":[]}]},
 "theirs":{"content":[],"children":[
   {"kind":"section","label":"a","content":[],"children":[]},
   {"kind":"section","label":"b","content":[],"children":[]}]}}
.
{"content":[],"children":[
  {"kind":"section","label":"a","content":[],"children":[]},
  {"kind":"section","label":"b","content":[],"children":[]}]}
````

D-12's third law, which is the one an implementation is most likely to fail.
Both sides made the **same** change; a merge that applies one side's difference
and then the other's, without noticing they agree, either renames twice or
reports a conflict where there is none:

````example merge
{"base":{"content":[],"children":[
   {"kind":"section","label":"a","content":[],"children":[]}]},
 "ours":{"content":[],"children":[
   {"kind":"section","label":"x","content":[],"children":[]}]},
 "theirs":{"content":[],"children":[
   {"kind":"section","label":"x","content":[],"children":[]}]}}
.
{"content":[],"children":[
  {"kind":"section","label":"x","content":[],"children":[]}]}
````

### Why these five operations, and why `move` is one of them

The vocabulary is not a taste. E-2 gives a node exactly four members, or six
when it carries an ordinal, and `children` is one of them. Three operations
change `children` — `insert`, `delete`, `move` — and two change the rest, which
is `set` and, for the two members that can be absent, `unset`. Every member E-2
names can be reached, and nothing else can be.

`docs/l2-correspondence.md` §7 question 2 asks whether *move* and *rename* are
primitives. They come out differently.

**`rename` is not a primitive.** It is `set` *p*, `label`, *v*. A label is a
member like any other, and giving it an operation of its own would say that a
label is special in a way E-2 does not say it is.

**`move` is a primitive, and naming it does not oblige anyone to find a move.**
This is the objection the question anticipates: §5 of the exploration shows no
single matching strategy sees a move, so requiring diffs to *contain* moves
would require a matcher nobody can write. Nothing here requires that. An
implementation that emits `delete` and `insert` where a move happened produces a
difference that is applicable and sound, and therefore conforms. `move` exists
so that an implementation which *did* see the move can say so, and so that a
consumer is not obliged to infer it from a deletion and an insertion that happen
to carry equal subtrees. It costs a consumer three lines and a producer nothing.

**`set` may change `kind`**, which answers question 6. §2.1 says a heading and a
bullet are different nodes, and that is about tree *equality*: two trees
differing in any node's kind are different trees, which Chapter 4 leaves exactly
as it found it. How a change is *expressed* is a separate question. Forbidding
`set kind` would force the conversion of an outline into headings to be a
deletion and a re-insertion of the whole subtree, throwing away the one thing
that conversion did not change — that the children are the same children — which
is precisely the information a difference exists to carry.

### What a conflict is, and why this chapter does not say

`docs/l2-correspondence.md` §7 question 5 asks for a definition of when two
edits conflict. **This RFC declines to give one, and that is a decision rather
than an omission.**

Defining conflict requires deciding which node of *ours* is which node of
*theirs*. That is the correspondence, and declining to specify the
correspondence is the whole of position (b). A chapter that defined conflict
while leaving correspondence undefined would be defining a term over something
it had refused to define, which is worse than silence because it reads as
settled.

What is required instead is everything that *is* forced:

- **D-12** pins the three cases where the answer cannot be anything else. One
  side did nothing; the other side did nothing; both did the same thing. No
  implementation may report a conflict in any of the three.
- **D-11** makes a conflict report mean something — it names nodes, by position,
  in a named tree, and a report that names a position addressing nothing is not
  a conflict report. "Reporting conflicts in terms of nodes" is §1.2.4's
  requirement, and D-11 is what makes it checkable.
- **D-13** stops the decision from depending on which side is called *ours*. Two
  peers merging the same three trees in opposite orientations must at least
  agree on whether there is a conflict; an implementation that says *clean* to
  one and *conflict* to the other cannot be used by both ends of a
  synchronisation.
- **D-10** keeps a clean merge projectable. A merged tree that was not
  well-formed could not be written back out, and the merge would have produced
  something this format cannot express.

Everything between those bounds is an implementation's judgement, exactly as
which hunks a text merge refuses is `diff3`'s judgement and not POSIX's.

### The round-trip consequence

**None.** Chapter 4 never reads a document and never writes one. Lift, canonical
projection, and the tree each denotes are untouched; no document that conformed
stops conforming, no tree that was well-formed stops being well-formed, and no
byte of any canonical projection changes. L0 is untouched, and so is L1.

The single point of contact with Chapter 2 is **D-5**, which says S-3 does not
reach a tree that exists only between two operations. That is a carve-out from a
prohibition, not a change to it: such a tree is never handed to an
implementation and never projected, which are the two things S-3 governs. The
carve-out is needed because ordinary differences pass through states Chapter 2
forbids — §2.4's S-6 requires `ordinal` and `delimiter` to appear together, and
removing two members takes two operations.

### How it is tested

**`tools/extract-examples.mjs`** gains the three info strings, which extract to a
`transforms` array beside `examples` and `rejections`, with a counter of its own.
The reasoning is RFC 0114's, unchanged and quoted in the script's own header: a
consumer reading `markdown` and `tree` off every entry of `examples` would throw
on an entry that has neither, and a shared counter renumbers every later test
when a case is inserted above it. §1.4.1 makes both a requirement. The array is
emitted whether or not it is empty, so that a consumer never has to tell "no
cases" from "an older suite".

**The rule-label pattern gains `D`.** It was `/^[LSPE]-\d+$/` until 2027-01-01
and is now `/^[LSPEX]-\d+$/` — it had fallen behind Chapter 3 since 2026-12-03,
which was found while writing this RFC and
[fixed separately](https://github.com/mindmapmarkdown/spec/pull/138) because it
stands whatever is decided here. Landing this chapter widens it once more, to
`/^[LSPEXD]-\d+$/`.

**What §1.4.3 asks for, and how each kind gives it.** The section requires *"an
input and the exact expected result"*. `apply` and `merge` give exactly that.
`diff` does not give an exact difference, because there is no exact difference —
but it gives an exact expected result for the composition of difference and
application, which is the operation D-6 is a requirement about. **That is the
load-bearing claim of this whole proposal**: the chapter is decidable because
the property it states is checkable end to end, even though the intermediate
value is not pinned. If that claim is wrong, position (b) is wrong with it.

**What the suite cannot show, stated rather than hidden.**

- **D-7's totality.** No finite suite demonstrates totality. It is checkable
  only by a generator, and this project has none; VERSIONING.md §5 condition 2
  is satisfied by explaining the absence, which this paragraph is.
- **D-8's self-determinism.** Invisible to a suite run once. A runner can check
  it by running each `diff` case twice and comparing the two differences, which
  costs nothing and needs no new case.
- **D-13's symmetry.** Needs no cases of its own either: a runner can re-run
  every `merge` case with *ours* and *theirs* exchanged and check that the
  clean-or-conflict outcome is the same.
- **A conflict.** Not testable at all, because no triple is *required* to
  conflict. The suite can show that a merge is clean where D-12 forces it; it
  can never show that one is not.

That last one is what position (b) costs, and it should be read next to what it
buys: every other requirement in the chapter is mechanically checkable.

### Malformed and hostile input

Chapter 4 introduces a **new class of untrusted input**: before it, an
implementation consumed documents and trees, and now it may be handed a
difference. SECURITY.md §2.2's first bullet asks for a stated point at which a
conformant implementation may refuse, and **D-4 is that point** — an operation
whose position addresses no node, or whose index is out of range, is not
applicable, and a difference containing one is not applicable to that tree.
Refusal is defined rather than left to be invented.

The bounds, one at a time:

- **A difference is finite** (D-3), and its operations are applied in sequence,
  so there is no recursion to drive.
- **A position is checked in O(min(len, depth))** — it stops addressing anything
  at the first index out of range, so a position of a million integers costs a
  shallow tree nothing.
- **An `insert`'s `node` is unbounded**, and is exactly as unbounded as a tree
  already is. It carries no new exposure, and no new bound is stated for it
  because stating one here and not in §2.6 would be arbitrary.
- **D-7's totality is unbounded**, as L1's totality over conforming documents
  already is (§1.3, *lift*). An implementation may not refuse a well-formed pair
  for being large. That is a real cost and it is the same cost L1 carries.

Nothing in Chapter 4 resolves, fetches, executes, or expands anything a
difference names, and nothing in it preserves more than the trees do.

### Interaction with existing requirements

| Section | Interaction |
|---|---|
| §1.1.2 | No identity is added. D-1's note says so in the text of the rule's own section, because a position is the thing most likely to be mistaken for one |
| §1.2.4 L2 | The first two bullets gain a pointer to Chapter 4, as the third already points to Chapter 3. The informative paragraph ending *"the rules for making it are not yet written"* is replaced by one that says what was decided and what was not |
| §1.3 | Four terms are added — **position**, **operation**, **difference**, **merge** — after **subtree at a node**, which is where dependency order puts them |
| §2.1 | Unchanged. Kind remains part of the tree; `set kind` is about expressing a change, not about equality |
| §2.4, S-3 | D-5 carves out trees that exist only between two operations. S-6 is why the carve-out is needed rather than merely convenient |
| §2.6, E-2 to E-9 | Borrowed whole. `node` is an E-2 node object, `value` is what E-3, E-4, E-5 and E-9 give that member, and D-6's equality is E-7's |
| L-12 | An ordinal is position plus the list's start number, so a difference that changes a list's start emits one `set` per sibling. That is verbose and correct; the intermediate trees fail S-5 and D-5 permits them |
| Chapter 2 preamble | *"These are Chapter 2's families; Chapter 3 adds X"* gains Chapter 4 and **D** |
| Chapter 3, X-1 | D-1 is the addressing RFC 0110's open question 5 asked for. This RFC defines it and does not spend it; an `example subtree` kind is a separate proposal |

### The class, and why it is Normative rather than Breaking

GOVERNANCE.md §3 defines Breaking as *"invalidates documents or implementations
that previously conformed"*, and says a disputed class is treated as the more
restrictive of the two. The dispute is real and is worth stating before someone
else states it.

**The Breaking reading.** §1.2.4 L2 already obliges an implementation to diff
and merge. Because no rule said what that meant, an implementation could claim
L2 on the strength of any difference at all. Chapter 4 could therefore take a
claim that stood yesterday and make it false — which is what Breaking describes.

**Why it is nevertheless Normative.** No *document* is affected; L0 and L1 are
untouched, and §1.2.3's conforming documents are exactly what they were. And no
implementation that *satisfied* §1.2.4 L2 is invalidated, because §1.4.3 makes
satisfying an untestable requirement impossible to establish: there was no L2
claim that could have been checked, and there is no L2 claimant. The
specification's own conformance rule — a claim names a level *and a version*
(VERSIONING.md §4) — means any future L2 claim names 0.3.0 or later and is made
against this chapter.

**What would change the answer.** One conforming implementation claiming L2
against 0.2.0. There is none; if a reviewer knows of one, that single fact makes
this Breaking, and the migration guide GOVERNANCE.md §3 requires becomes this
RFC's obligation rather than a paragraph explaining its absence.

**Version impact: MINOR — 0.3.0.** New requirements, nothing invalidated.
VERSIONING.md §1 makes `spec.md` and the generated suite the versioned
artifacts, and both change.

## Alternatives

### Doing nothing

L2 stays unclaimable, 1.0 stays unreachable (VERSIONING.md §5 condition 1), and
§1.2.4 keeps naming two operations it does not define. It loses because the cost
is not stasis but a standing untruth: the level table promises a capability the
specification cannot say it has, and every month that stands is a month an
implementer could have read it and believed it.

### (a) Specify the matching algorithm

Two-pass matching in the style of GumTree — equal subtrees matched first,
parents matched when enough of their children already are — with the similarity
constant, the tie-breaks, and the traversal order written down, so that two
implementations produce the same difference.

Rejected, and `docs/l2-correspondence.md` §5 is the argument rather than taste.
The measured ordering of the three candidate strategies **changes with the
corpus**: `spec.md`'s own history puts unsound path matching at 99.7% while
`CHANGELOG.md`'s most recent revision pair puts it at 3.9%. A number that moves
with the corpus is a tuning parameter, and a tuning parameter in a standard
cannot be retuned without a Breaking change. It would also be the first
requirement in this specification that is a procedure rather than a property,
and Chapters 1 and 2 are property-shaped on purpose.

The thing (a) buys is real and should be said: interoperable differences, two
tools that can be compared, and a conformance test that states an expected
difference rather than an expected result. If that is ever wanted, it is
available as a *profile* over this chapter — an extra requirement that pins the
correspondence, claimed on top of L2 — and not as a replacement for it.

### (c) Specify the correspondence as exchangeable data, first

Define a way to *write down* a correspondence and specify difference and merge
as functions of one, leaving who computes it out of scope the way lift's input
is out of scope. `docs/l2-correspondence.md` recommends this as the next step
and this RFC agrees with it.

Rejected **as a first step**, not as a direction. (c) needs a way to name a node
from outside a tree, and a vocabulary for what a difference says — which is D-1
and D-2, which is this RFC. Doing (c) first would mean writing both anyway and
writing them without the one thing that makes them checkable. (b) is a
prerequisite, not a competitor.

### Move diff and merge out of L2 into a new L3

The most tempting alternative, because it makes L2 claimable this afternoon:
redefine L2 as subtree exchange, which Chapter 3 has already written, and put
diff and merge in a level above it.

Rejected for two reasons. It is Breaking — an L2 claim would mean something
different from what §1.2.4 has meant since the level table was written, which is
the definition in GOVERNANCE.md §3 — and, worse, it sets a conformance boundary
to fit what the project has finished rather than what the boundary means. L2 is
named *Round-trip*, and diff and merge are why. A level table that tracks
progress is a release note wearing a level table's clothes.

It also does not remove the work. It renames the gap and leaves it.

### Adopt JSON Patch (RFC 6902)

§1.4.4 requires this to be answered rather than waved at, and it is the closest
prior art there is: an IETF standard for a sequence of operations over a
structure, with `add`, `remove`, `replace`, `move`, `copy` and `test`, addressed
by JSON Pointer (RFC 6901).

**Not adopted, for one structural reason and two small ones.** The structural
one: JSON Patch is defined over a JSON document, and addresses by a pointer into
that document's JSON. A tree is not JSON. §2.6 is explicit that its encoding is
*"a test fixture encoding and nothing more"*, and defining Chapter 4's addressing
as a pointer into that encoding would make a normative chapter depend on a
notation the specification went out of its way not to bless. D-1 addresses a
**node of a tree**; E-1 to E-10 then say how to write one down for the suite, and
the dependency runs in that direction and not the other.

The two small ones: `copy` and `test` have no work to do here, and JSON Patch's
`move` is defined over JSON arrays in terms this chapter would have to restate
for `children` anyway.

**What interoperation is available, and is taken.** D-15's encoding is
deliberately JSON Patch-shaped — an array of objects, each with an operation
name and a path — so that a mechanical mapping between the two exists for any
implementation that wants one. §1.4.4 asks for the burden of argument to fall on
departing from an existing answer; this departs on addressing, where the reason
is structural, and keeps the shape everywhere else.

### Adopt a CRDT or operational transform

Yjs, Automerge, and the OT family solve concurrent editing properly, and a
reader will reach for them before reading this far.

Rejected on the ground RFC 0016 already settled. Every one of them needs a
**node identity** assigned when the node is created and carried with it. RFC
0016 removed identity from what this specification defines, and §1.1.2 keeps it
out, because a tree carrying identity cannot be lifted deterministically: a
Markdown document does not state one, so lift would have nothing to derive it
from, and two implementations lifting the same document would produce different
trees. A CRDT over Mindmap Markdown is a perfectly good thing to build *above*
this specification, on a sidecar (§1.3) that the meaning of a document must not
depend on. It cannot be the specification.

### Leave the operation vocabulary open

Let an implementation define operations of its own, with D-2 naming five as a
floor.

Rejected. A consumer cannot apply a difference containing an operation it does
not know, so soundness — the one property the chapter rests on — would be
unverifiable between any two parties. An open vocabulary also makes `apply`
examples impossible, and those are the only exactly-pinned tests the chapter has.

### Prior art with no answer to borrow

**OPML** has no difference model; it is a document format and says nothing about
two documents. **XML tree diff** — `xmldiff`, Microsoft's XML Diff and Patch,
and the research line behind them — met this exact matching problem and no
member of it standardised a matcher either, which is evidence for (b) rather
than against it. **`diff3` and three-way text merge** are where D-12's three
laws come from, and where the stance that a conflict is the tool's judgement
rather than the standard's comes from; adopting an existing answer is what
§1.4.4 prefers, and that is what D-12 does.

## Unresolved questions

### Blocking acceptance

**Whether a clean merge must be symmetric in its result, not only in its
decision.** D-13 requires the two orientations to agree on *whether* there is a
conflict and explicitly does not require their merged trees to be equal. One
case decides it: *ours* inserts a first child, *theirs* inserts a different first
child, and neither touches anything else. If the result must be symmetric, that
case has to be a conflict, because the two orientations would otherwise disagree
about which of the two new nodes comes first. If it need not be, a merge is
order-dependent in a way two peers will notice. The comment period should settle
which, because it is the difference between a merge that converges and one that
only almost does.

**Whether `move`'s destination is read before or after the removal.** D-2 says
after, and the fifth example pins it. The alternative — reading *q* against the
tree as it was — is arguably what a reader expects, and has the property that
the two positions in a `move` are both positions in the same tree. It was not
chosen because reading after the removal makes a move into the moved subtree
inexpressible rather than forbidden: there is no position for a node that is no
longer there, so no cycle rule is needed. That is an argument, not a proof that
the expectation is wrong.

### Deliberately left to a later RFC

**An encoding for a conflict report.** D-11 says what a report must name and
gives no way to write one down. Until there is one, no example can require a
conflict — and requiring a conflict needs a definition of conflict, which needs
the correspondence. All three wait on the same RFC, which is (c).

**An `example subtree` kind, so Chapter 3 can be tested.** RFC 0110's open
question 5 asked for an example kind carrying more than one tree, and it was
named again as question 4 of `docs/l2-correspondence.md` §7. This RFC answers the
addressing half — D-1 — and deliberately spends none of it: X-1 needs a kind
carrying a tree, a position, and a document, which is its own proposal. The four
X rules still have no examples, and VERSIONING.md §5 condition 2 still wants
them before 1.0.

**Whether the suite should record the size of each implementation's
difference.** Not as a requirement — D-6 is satisfied by any sound difference,
including `delete` everything and `insert` *B*. But a suite that recorded how
many operations each implementation used would make the quality difference
between two conforming implementations visible without making it normative,
which is the one thing (b) gives up. It is a conformance-runner question, not a
specification one.

### What implementation experience is expected to teach us

**Whether D-7's unbounded totality needs a stated bound.** SECURITY.md §2.2
asks for a defined point of refusal for anything unbounded, and D-7 has none —
an implementation may not refuse a well-formed pair for being large. L1 carries
the same unbounded totality for lift and nobody has hit it, which is why this
RFC does not propose a bound. A first real L2 implementation over a large
corpus is what would show whether that was right.

**Whether five operations is the right number.** `move` is the one that could
turn out to be unused: if no implementation ever emits one, it is a member of
the vocabulary that only costs consumers. It stays because removing an operation
from the vocabulary later is Breaking and adding one is not, so the cheap
mistake is to include it.

## Decision and rationale

<!--
  LEAVE THIS EMPTY UNTIL THE COMMENT PERIOD HAS ENDED — 2027-01-15.
  Filled in by the maintainer, who is required by GOVERNANCE.md §4 to write
  down why.
-->

---

*This document is licensed under
[CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/). See
[`LICENSE`](../LICENSE) for the licensing of this repository as a whole.*
