# RFC 0114: Rejection examples

**Translations** — [한국어](ko/0114-rejection-examples.md). This English text is
the authoritative one; a translation is a reading aid and carries no
normative force, and the decision recorded below is made against this file.

| | |
|---|---|
| **Status** | Accepted |
| **Class** | Normative |
| **Author(s)** | `정제영 <ok@baro.pro>` |
| **Created** | 2026-11-18 |
| **Comment period ends** | 2026-12-04 |
| **Discussion** | <https://github.com/mindmapmarkdown/spec/pull/114> |
| **Supersedes** | — |
| **Superseded by** | — |

## Summary

Give the conformance suite two kinds of example whose expected outcome is a
**refusal** rather than a tree — `example non-conforming`, a Markdown document
no tree may be assigned to, and `example not-well-formed`, a tree that must be
rejected and must not be projected — and add the one rule that is missing for
the first of them to be a requirement at all.

The two kinds are not new ideas. They are
[RFC 0043](0043-well-formed-round-trip.md) unresolved question 3 and
[RFC 0085](0085-well-formed-or-not-conforming.md) unresolved question 1, filed
fifteen months and six weeks before this RFC respectively, one for each
direction. RFC 0085's decision says what to do with them:

> `S-1` has the same gap today, which is why this does not block, but the gap is
> wider and **whoever writes the suite should treat it as the first thing to
> fix.**

## Motivation

Eight of this specification's forty-four rules — `S-1` through `S-8` — cannot be
exercised by the conformance suite. The obstacle is the format of the suite, and
for one of the two directions it is also a rule that was never written.

### 1. The suite cannot observe a refusal, measured

Against `examples/examples.json` at `v0.1.1`, every entry run through the
reference implementation:

| | |
|---|---|
| examples | 54 |
| inputs that are **not** conforming documents | **0** |
| trees that are **not** well-formed | **0** |

Every input is a conforming document and every tree is well-formed, so no
assertion in the suite is ever in a position to find out what an implementation
does with input §2.4 turns away. An implementation that omits the §2.4 check
altogether passes the published suite in full, at L1.

What that permits is not a wrong document. Handed this tree — a section under an
item, which `S-1` forbids —

```json
{"content":[],"children":[
  {"kind":"item","label":"a","content":[],"children":[
    {"kind":"section","label":"h","content":[],"children":[]}]}]}
```

an implementation with no check writes, measured:

```markdown
- a
```

The section is **gone**. `S-3` exists for exactly this, in the words *"MUST NOT
project it by coercing the offending nodes to `item`"*, and §2.4.1 gives the
reason: silent coercion *"would produce a document that lifts to a different
tree from the one projected, breaking that requirement in the one place it is
hardest to notice."* Nothing in the suite notices either.

### 2. The document direction has no rule to test

§1.2.3 defines a conforming document and then says:

> What an implementation does with such a document is specified in Chapter 2.

Chapter 2 says it in §2.4, in a paragraph marked *(Informative)*:

> *(Informative)* A document whose tree would not be well-formed is not a
> conforming document (§1.2.3), and lift assigns it no tree.

§1.2.2's test for informative material is that it *"creates no obligation, and
no implementation can be found non-conformant against it."* Every `MUST` about
refusal in the document is `S-3`, whose subject is **a tree**, and §1.2.4 L1's
`MUST` is about *conforming* documents only — it says nothing about the others.

So the promise §1.2.3 makes is kept, normatively, only by reading `S-3` as
reaching a tree that lift has just produced rather than one an implementation
was handed. That reading is available and it is probably the intended one; it is
not what §2.4's surrounding text invites, and an informative sentence is the only
place the narrower reading is corrected. `GOVERNANCE.md` §3 says a disputed class
is *"treated as the more restrictive of the two"*, which is why this RFC is
Normative rather than Clarifying: if the wide reading is right, `L-15` below
changes nothing, and if it is wrong, `L-15` changes what conforms.

An example whose expected outcome is *no tree* needs a rule saying so. That is
the whole of this RFC's normative content.

### 3. §2.4.1's recorded reason is right about the format and not uniform across the rules

The last paragraph of §2.4.1 reads, in part:

> **No example is given for any rule in this section.** The suite is a list of
> documents, and a document these rules turn away has no tree to write down.

That is a recorded reason, and
[`VERSIONING.md` §5](../VERSIONING.md#5-what-10-would-mean) condition 2 accepts
one in place of a test. Measured, it does not hold the same way for all eight.
Of the seven shape rules, **two can be reached by a Markdown document and five
cannot**:

| Rule | A document reaches it? | Why |
|---|---|---|
| `S-1` | **yes** | `- a` then `␣␣# h` lifts, under `L-1` and `L-2`, to a section under an item |
| `S-8` | **yes** | a setext heading carrying a hard break lifts to a section label with a line feed |
| `S-2` | no | a section's depth is nesting (`L-5`) and ATX stops at six, so no document denotes a seventh |
| `S-4` | no | front matter is positional (`L-10`); the same three lines elsewhere are a thematic break and a setext heading |
| `S-5` | no | a restart needs an interrupting block, and `L-3` makes that block the preceding node's content, so a document's tree satisfies `S-5` by construction |
| `S-6` | no | `1000000000.` is a paragraph, not a list marker, so no document crosses the bound |
| `S-7` | no | tried against 31 documents written to provoke it; every one lifted to a well-formed tree |

For five rules the **input cannot be written** in Markdown at all, and the
recorded reason is exactly right. For `S-1` and `S-8` the input can be written —
`- a` / `␣␣# h` is written out in §2.4.1 already, as prose — and the only
obstacle is that the format has no way to write *"and there is no tree."*

That difference is why there are two kinds rather than one, and it is also why
RFC 0043 and RFC 0085 each filed one of them.

### 4. The two kinds do not test the same code

In the reference implementation `S-1` is enforced twice, in two places that
share no line: `lift.js` refuses a heading inside a list item while lifting the
document, and `tree.js` refuses a section with an item ancestor in a tree it is
handed. An implementation can have either without the other, and the published
suite sees no difference. A document case and a tree case are therefore not two
spellings of one test.

### 5. What this is for

Condition 2 of `VERSIONING.md` §5 is met today, by its own letter: the reason is
recorded in §2.4.1. Condition 3 asks for *"two independent implementations
[that] pass, at the level each claims."* Eight rules the suite cannot observe
are eight rules a second implementation can fail while passing — and the failure
mode `S-3` names is a node that disappears with no error. Meeting condition 2's
letter is what would make condition 3's pass mean less than it reads.

## Detailed design

### §2.4 — the rule that is missing

**L-15.** An **L1** implementation MUST NOT assign a tree to a document that is
not a conforming document (§1.2.3).

It lands beside `S-3`, which is the same requirement for the other direction,
and the pair is then complete: `S-3` for a tree an implementation is handed,
`L-15` for a document it is given. How either refusal is reported is outside this
specification (§1.1.2), as RFC 0085 unresolved question 2 already decided —
*"Whether it says why, and how, is product design."*

**`L-15` is scoped to L1 and `S-3` is not, deliberately.** An L0 implementation is
every existing Markdown reader, editor, renderer, and diff tool, *"without
modification"* (§1.2.4). `S-3` never reaches one, because an L0 implementation
is never handed a tree. An unscoped `L-15` would reach all of them and require a
renderer to refuse to render — which fails L0, and §1.2.4 says a proposed
requirement that fails L0 *"fails §1.4.1 with it."* The asymmetry is the scoping
that keeps the rule inside L0's promise.

### §2.6 — the two kinds of example

A rejection example is a fenced block whose info string is `example` followed by
one of two names, with the same `.` separator the existing examples use:

````markdown
````example non-conforming
- a

  # h
.
S-1
````
````

````markdown
````example not-well-formed
{"content":[],"children":[
  {"kind":"item","label":"a","content":[],"children":[
    {"kind":"section","label":"h","content":[],"children":[]}]}]}
.
S-1
````
````

Before the separator is the input — a Markdown document, or a tree encoded
exactly as `E-1` to `E-9` already say. After it are the rule labels the case is
written for, one per line.

**No new `E-rule` is proposed, and that is a choice rather than an omission.**
§2.6's rules are about the tree encoding, and the `not-well-formed` kind reuses
them unchanged; what is new is which trees appear and what is expected of them,
and the expectation is `S-3` and `L-15`. The example *syntax* — the `example`
info string, the `.` separator, the `→` and `␣` conventions — has never been
normative in `spec.md` for the existing kind either; it lives in
`tools/extract-examples.mjs` and [`CONTRIBUTING.md` §6](../CONTRIBUTING.md).
Making the new kinds normative while the old one is not would put the suite's
own format in two registers. Whether **all** of it should become normative is
unresolved question 2.

**The rule labels are a record, not a requirement.** An implementation satisfies
the case by refusing the input; it may report any rule, or none. The measurement
behind that is in the case table below.

### Where the cases go

In §2.4, beside the rules they are written for.
[`CONTRIBUTING.md` §6](../CONTRIBUTING.md) states the arrangement this suite
depends on — examples are *"written inline in spec.md, next to the rule they
demonstrate"* — and §2.6 holds the examples that are about the encoding. A case
for `S-5` belongs beside `S-5`.

### The cases proposed

Eleven. Each was run against the reference implementation, which refuses every
one and names the rule in the first column, except the last row.

| Rule | Kind | Case |
|---|---|---|
| `S-1` | non-conforming | `- a` then `␣␣# h` |
| `S-8` | non-conforming | a setext heading whose first line ends in two spaces |
| `S-1` | not-well-formed | a section under an item |
| `S-2` | not-well-formed | a section at depth 7 |
| `S-4` | not-well-formed | a `front_matter` entry that is not the root's first |
| `S-5` | not-well-formed | a restart whose preceding node has no content |
| `S-6` | not-well-formed | an `ordinal` with no `delimiter` |
| `S-6` | not-well-formed | a list beginning at `1000000000` |
| `S-7` | not-well-formed | an item labelled `1. Install` |
| `S-7` | not-well-formed | an item labelled `---` |
| `S-8` | not-well-formed | a section label holding a line feed — refused, reported as `S-7` |

`S-3` and `L-15` need no case of their own. They are the rules that say *refuse*,
so every row above tests one of them; a case for `S-3` alone would be a case
with nothing in it.

The last row is why the labels are a record. §2.4 says *"`S-7` is read only for
a tree that satisfies the other six"*, and `S-8` is one of the six, yet the
reference implementation reads `S-7` for that tree and reports it — a correct
verdict reached through the wrong rule. Requiring the label would make that
refusal non-conformant. See unresolved question 3.

### How it is extracted

`tools/extract-examples.mjs` already reserves the door, and says why:

> unrecognised example flavour. Only a bare `example` info string is defined; if
> the specification needs another kind of example, the format has to be
> specified before it can be extracted.

The cases extract to a **new top-level `rejections` array**, beside `examples`,
each entry carrying `rejection` — its own counter — `section`, `heading`,
`start_line`, `end_line`, `kind` (`document` or `tree`), one of `markdown` or
`tree`, and `rules`.

A separate array and a separate counter, for two measured reasons.
`conformance.test.js` reads `e.markdown` and `e.tree` from every entry of
`suite.examples`, and three of its four test groups throw on an entry that has
neither; §1.4.1 makes backward compatibility *"a requirement, not a courtesy"*,
and a consumer that ignores an unknown top-level key keeps passing. The counter
is separate because every test in that file is named from `e.example`, so a
shared counter would rename tests in every downstream suite each time a case was
inserted above them.

### How it is tested

Two groups, which the reference implementation gains with the suite:

- for each `kind: "document"` entry, lifting the Markdown must not yield a tree;
- for each `kind: "tree"` entry, the tree must be rejected, and projection must
  not be attempted on it.

And one coverage record, printed rather than asserted, in the shape
`conformance.test.js` already uses for canonical examples: how many of §2.4's
nine rules have at least one case. That number is what
`VERSIONING.md` §5 condition 2 is asking about, and it belongs where it can be
read off a test run.

### §2.4.1 — the paragraph this replaces

The paragraph beginning *"**No example is given for any rule in this
section.**"* becomes false when the first case lands. It is replaced by what the
measurement in Motivation §3 found: that five of the eight cannot be reached by
any Markdown input, that `S-1` and `S-8` can, and that both directions are now
written as cases whose expected outcome is a refusal. Its closing clause —
*"these rules are decidable — one projection, one lift, and one `E-7`
comparison — without the suite being able to state a case"* — keeps its first
half and loses its second.

### What does not change

No rule of §2.4 changes, and no document's conformance changes. An
implementation that today refuses what §2.4 turns away alters nothing; what
changes is that the suite can tell whether it does.

## Alternatives

### One kind, with the input sniffed as JSON or Markdown

Rejected, and not on taste. A tree encoding is JSON, and a Markdown document may
also be JSON: measured, the text

```
{"content":[],"children":[]}
```

is at once a well-formed tree and a conforming document — a root whose content
is one paragraph with that source. A single kind would have to guess which test
was meant, which is the undecidable conformance §1.4.3 forbids, in the one file
whose purpose is to remove ambiguity.

### Rejection cases as entries in the existing `examples` array

Rejected on §1.4.1, measured above: every existing consumer reads `markdown` and
`tree` from every entry of that array.

### Require the implementation to name the rule

Rejected on the measurement in the last row of the case table, and on RFC 0085
unresolved question 2, which already placed the wording of a refusal outside
this specification. Requiring the label would make a correct refusal
non-conformant and turn the suite into a test of diagnostics — a quality of an
implementation, not of its conformance.

### Add `L-15` without the examples, or the examples without `L-15`

Both rejected, for the same reason in opposite directions. `L-15` alone restates
in normative form what §2.4's informative note already says, and nothing would
test it — which is how the gap arose. The examples alone would give the
`non-conforming` kind no requirement to assert against: an implementation could
assign a tree to `- a` / `␣␣# h` and point out, correctly, that no `MUST`
forbids it.

### Leave it, and keep the recorded reason

What `VERSIONING.md` §5 condition 2 permits, and the reason is already written.
Rejected on Motivation §5.

## Unresolved questions

**Resolved during the comment period**, 2026-11-20, by the maintainer, who is
required to write down why (`GOVERNANCE.md` §4); the amendment is
<https://github.com/mindmapmarkdown/spec/pull/115>. One answer renames a rule, so
the period is re-run from this revision and now ends **2026-12-04**, on the
precedent [RFC 0093](0093-informative-marking.md) set — a period has to cover
the text as it stands. §2 says labels *"are stable and may be cited"*, so the
name a second implementation will cite is published for a full fourteen days
rather than for eleven.

1. **`non-conforming` and `not-well-formed`, as proposed.** Measured: `invalid`
   appears **nowhere** in `spec.md`. `conforming document` is defined in §1.2.3
   and `well-formed` in §2.4, so the proposed names send the reader of a failing
   case to a definition, while `invalid-document` would send them to a word this
   specification does not use. The length is paid once per case by a human
   reading it, and by no parser.
2. **No — the suite's format does not become normative, and it does get
   specified.** Three grounds. *Scope*: `spec.md` specifies `md ↔ tree`, and the
   file the suite ships in is neither. *Cost*: by `GOVERNANCE.md` §3 a normative
   format makes every new example kind a Normative change and every change to
   the format Breaking, and this RFC expects the suite to grow and names a third
   and fourth kind as wanted (question 5). *And the need behind the question is
   not met by making it normative* — it is met by writing it down, which
   measurement says nothing does today: `examples/` holds `examples.json` and
   nothing else, and `CONTRIBUTING.md` §6 documents the contributor's workflow
   while specifying neither the fence, the info string, the `.` separator, nor
   the shape of `examples.json` itself.

   So this answer accepts an obligation in place of the one it declines.
   `examples/README.md` specifies the artifact a consumer reads — the top-level
   members, both arrays, every kind, and the separator — is versioned with the
   suite, and moves to the `conformance` repository when that exists. It lands
   with this RFC, not before. `E-1` to `E-10` keep the one part of the format
   that *is* about `md ↔ tree`: the tree encoding.
3. **`L-15`, not `S-9`.** The same sentence of §2 that decides
   [RFC 0110](0110-subtree-exchange.md)'s label question decides this one: **S**
   is *"for the trees lift can produce."* Every S-rule's subject is a tree or a
   node, `S-3`'s included — *"a tree that is not well-formed."* This rule's
   subject is a **document**, and what it requires is that lift produce **no**
   tree for it; there is no tree here for an S-rule to govern. The rules whose
   subject is a document are L-rules — `L-8`, *"Lift MUST be a function of the
   document text alone"*, and `L-10`, *"If a document's first line…"* — and this
   one is the exact dual of §1.2.4 L1's *"MUST lift every conforming document"*,
   which is a statement about lift. Deciding `X-n` on that convention and `S-9`
   against it would have been two principles, used once each.

   The label is not the placement. `L-5`, `L-6` and `L-7` are printed in §2.3,
   far from `L-1` to `L-4`, so a family is not confined to one section. `L-15`
   is printed in §2.4 immediately before `S-3`, where the pair reads as one
   thing, and §2.4.1's informative *"lift assigns it no tree"* is rewritten to
   cite `L-15` rather than to assert it. The free labels left are `S-9`, `P-13`
   and `E-11`.

**Deliberately left to a later RFC.**

4. **`S-7`'s reading order.** §2.4 says `S-7` is read only for a tree that
   satisfies the other six. Read as a definition of the predicate, the reference
   implementation's report is a diagnostic choice and conformant; read as a
   requirement on behaviour, it is not. This RFC takes the first reading. Which
   one the document means is worth stating, and is not this RFC's to state.
5. **An example kind that carries more than one tree.** Named as deferred by
   RFC 0110 unresolved question 5 and by
   [`docs/l2-correspondence.md`](../docs/l2-correspondence.md) §7, and not
   provided here. This RFC's contribution to it is the spelling: a kind is
   `example <name>`, which leaves the room a third and fourth will need.
6. **Whether projection deserves positive cases of its own.** A tree that must
   not be projected is covered. Whether the suite should also carry well-formed
   trees with their canonical document pinned — projection's positive direction,
   currently derived in `conformance.test.js` rather than stated in the suite —
   is a separate and larger question.

**What implementation experience is expected to teach us.** Whether eleven cases
is the right number. One per rule is the floor condition 2 asks for, and `S-6`
has five clauses of which the table tests two. The cases are cheap, and the
argument for more of them is the argument for the suite, so the expectation is
that this grows rather than that it is finished.

## Decision and rationale

**Accepted**, 2026-12-04, by lazy consensus at the end of the fourteen-day
period re-run from the 2026-11-20 revision. No objection was raised.

**Nobody wrote, and the proposal did not move.** What moved was underneath it.
Its own *Unresolved questions* were answered on 2026-11-20 by the maintainer,
who is required to write down why ([`GOVERNANCE.md`
§4](../GOVERNANCE.md#4-decision-making)); the amendment is [pull request
115](https://github.com/mindmapmarkdown/spec/pull/115), and because one answer
renamed the rule from `S-9` to `L-15` the period was re-run from that revision,
which is why it closes today rather than on 2026-12-02. Since then RFC
[0110](0110-subtree-exchange.md) landed in `spec.md` on 2026-12-03, taking the
rule count past the number this document states, and `mindmapmd`
[#33](https://github.com/mindmapmarkdown/mindmapmd/pull/33) changed the wording
of a message measured here. Both are recorded below: a decision that rests on
measurement has to say when the thing measured moved.

### Why this outcome

The defect is a promise with nothing behind it. §1.2.3 defines a conforming
document and says *"What an implementation does with such a document is
specified in Chapter 2"*, and for a document that is **not** one, every `MUST`
in Chapter 2 about refusal has a **tree** as its subject. The obligation is
carried, today, by one sentence marked *(Informative)* — which §1.2.2 defines
as creating no obligation at all. `L-15` is the whole of this RFC's normative
content, and it is one sentence long because the gap is one sentence wide.

Three things carried the decision, each checkable rather than argued.

- **A conforming implementation pays nothing for `L-15`.** The implementation it
  costs something is the one that silently coerces — and that coercion was
  reproduced today, below, with the section gone from the output and nothing in
  the published suite in a position to notice. A rule that only constrains the
  behaviour nobody wants to defend is the cheapest kind to add.

- **The scoping is what keeps it inside L0's promise.** `L-15` binds **L1** and
  `S-3` does not, which looks like an inconsistency until the asymmetry is
  read: an L0 implementation is every existing Markdown renderer *"without
  modification"* (§1.2.4) and is never handed a tree, so `S-3` cannot reach one,
  while an unscoped `L-15` would reach all of them and require a renderer to
  refuse to render. §1.2.4 says a requirement that fails L0 *"fails §1.4.1 with
  it."* The scope is not a hedge; it is the rule being stated at the only width
  that survives §1.4.1.

- **The answer that declines something accepts something in its place.**
  Question 2 refuses to make the suite's format normative and commits to
  `examples/README.md` instead, *"with this RFC, not before."* That is the part
  of this decision that can decay, because nothing checks it: the measurement
  that `examples/` holds `examples.json` and nothing else still holds today, and
  the only thing that will change it is the landing doing what the answer says.

### Measured again on the day, not quoted

Every number below was taken again today against `mindmapmd` at `origin/main`,
commit `f77926c`, with a clean working tree, rather than copied from the
sections above — the practice RFC [0091](0091-line-endings.md) and RFC
[0110](0110-subtree-exchange.md) each followed in their own decisions.

The suite, unchanged:

| | |
|---|---|
| examples | 54 |
| inputs that are **not** conforming documents | **0** |
| trees that are **not** well-formed | **0** |

The coercion, reproduced through the implementation's unchecked writer — the one
function documented as *"the writing half of projection, with no
well-formedness check"*, which is what an implementation without the §2.4 check
amounts to. Handed the `S-1` tree, it writes `- a`, the section is **gone**, and
lifting that output back gives a tree with one node where the original had two.

The eleven cases, each run against the implementation: **all eleven are
refused.** Ten report the rule in the first column. The eleventh — a `section`
label holding a line feed, which is `S-8` — is refused and reported as

```
S-7: the canonical projection lifts to a different tree
```

exactly as the table above says, which is the record unresolved question 4 is
left to resolve.

One quoted message has moved. `mindmapmd`
[#33](https://github.com/mindmapmarkdown/mindmapmd/pull/33) merged on
2026-12-03, during this period, and the `S-6` refusal now reads

```
S-6: an ordered list at the root starts at 1000000000, which no marker can carry
```

where the gap after *at* used to be empty. The verdict is the same one; only its
wording changed, and it changed because re-measuring RFC 0110 read the sentence
rather than matching `/S-6/` against it.

**One number above is stale.** *Motivation* opens with *"forty-four rules"*;
measured today, `spec.md` states **48** — L 14, S 8, P 12, E 10, X 4 — because
RFC 0110 landed Chapter 3 on 2026-12-03. The argument is untouched: *"eight
rules, `S-1` through `S-8`"* is still eight, still exactly the rules the suite
cannot exercise, and four more rules in a family the suite does not reach either
makes the case larger rather than smaller.

### What re-measuring found that this RFC did not

*Motivation* §3's table says no document reaches `S-7`, on the evidence of 31
documents written to provoke it. A 32nd does, and it is one a person can type.

Eight space characters are removed by JavaScript's `String.prototype.trim()`
and are not removed by the rule CommonMark states: U+00A0, U+1680, U+2000,
U+2007, U+202F, U+205F, U+3000 and U+FEFF. `labelOf` trims with it —
`src/lift.js:386` for an item label, `:394` for a heading's. Measured, that
produces two outcomes, and the quieter one is the worse:

- **`- ` + U+00A0, with nothing else in the label** — and the same for the other
  seven — is **refused**, citing `S-7`. So a document does reach `S-7`, and that
  cell's *no* is wrong as of today.
- **`- ` + U+00A0 + `x`** is **accepted**, and the character is gone: it lifts to
  the label `x` and projects to `- x`. A leading or trailing one is deleted, an
  interior one survives, and nothing reports anything. That is the failure this
  specification exists to prevent — a round-trip that loses a character where it
  is hardest to notice — reached by four keystrokes.

**`spec.md` never says which characters `whitespace` denotes.** `E-4` records a
label *"with leading and trailing whitespace removed"* and `P-8` forbids a line
ending *"in whitespace"*, and neither says which characters that is. §1.5.1
argues for inheriting CommonMark's answer, and CommonMark 0.31.2 gives one
explicitly: a paragraph's and a heading's raw content is formed *"by
concatenating the lines and removing initial and final spaces or tabs."* Spaces
or tabs — not the Zs category, which U+00A0 and six of the eight above belong
to. So the narrow reading is almost certainly the intended one; what is missing
is any sentence saying so, and until there is one, `E-4`'s trim is this
specification's own operation with an undefined term in it.

**The substrate loses the character first, which is the part that matters for
an implementer.** Measured against `commonmark.js` 0.31.2, the parser this
implementation is layered on: U+00A0 followed by `h`, as an ordinary paragraph,
parses to the inline text `h` and renders as `<p>h</p>`, because
`inlines.js:983` trims the block's string content with JavaScript's `trim()`
rather than with the rule quoted above. The consequence for anyone writing a
second implementation is concrete: **a label taken from the CommonMark AST
cannot satisfy `E-4`**, which asks for the inline content *"exactly as it
appears in the source."* It has to be read from the document text, which is
what `rawSourceOf` does — and then `labelOf` gives the character back with a
`trim()` wider than the rule. The narrow trim is already in the same file, one
function away: `trimLines` removes a space or a tab and nothing else, and it is
what a recorded `source` is trimmed with. So the two answers disagree inside
one document — a paragraph ending in U+00A0 round-trips byte for byte, and the
same character at the end of a label does not survive.

None of this changes what is accepted here. `L-15`, the two kinds, the eleven
cases and §2.4.1's rewrite stand as written. What falls is one cell of an
informative table, and a table in an RFC is a record of what was measured when
it was written, so it is corrected here rather than edited there. Two things are
filed instead, neither in this RFC's scope: the implementation defect,
`mindmapmd` [#34](https://github.com/mindmapmarkdown/mindmapmd/issues/34), and
the question of what `whitespace` denotes, `spec`
[#124](https://github.com/mindmapmarkdown/spec/issues/124).

It also answers part of question 6 before it is asked. A `non-conforming` case
for `S-7` would not have caught the silent loss, because the silent loss
produces a **conforming** document. The case that catches it is a well-formed
tree with its canonical document pinned — which is exactly what question 6 asks
whether the suite should carry.

### What landing this requires in `spec.md`

Accepting an RFC records a decision; it does not make the edits the decision
permits. Those are a change of their own and [`GOVERNANCE.md`
§3](../GOVERNANCE.md#3-classes-of-change) grades them separately. What goes into
them this document has already settled:

- **`L-15` in §2.4**, printed immediately before `S-3`, where the pair reads as
  one thing.
- **§2.6 — the two kinds**, `example non-conforming` and `example
  not-well-formed`, with the same `.` separator the existing examples use.
- **The eleven cases**, each beside the rule it exercises in §2.4.
- **§2.4.1's last paragraph**, rewritten: the recorded reason is right for five
  of the seven shape rules and the format is no longer the obstacle for the
  other two, and the informative *"lift assigns it no tree"* cites `L-15`
  rather than asserting it.
- **`examples/README.md`**, which question 2 accepted in place of a normative
  format, and which lands with this RFC rather than after it.
- **The extractor and its tests**, which refuse an unrecognised flavour today
  and so must learn both names before either case can be written.
- **`examples/examples.json` regenerated**, never edited.

### The questions this decision leaves open

Accepted with four questions open, deliberately. None of them can be answered
in a way that contradicts what is accepted here.

4. **`S-7`'s reading order.** The eleventh case is the record of why it matters:
   a correct verdict reached through the wrong rule. This RFC takes the reading
   that makes it conformant and does not settle which reading the document
   means.
5. **An example kind carrying more than one tree.** Needed for the re-rooting
   relation RFC 0110 left to the reader, and for diff and merge. This RFC's
   contribution is the spelling: `example <name>` leaves the room.
6. **Whether projection deserves positive cases of its own.** The finding above
   is an argument for yes, found after the question was filed.

**What implementation experience is expected to teach us** is whether eleven is
the right number. `S-6` has five clauses and the table tests two. The cases are
cheap and the argument for more of them is the argument for the suite, so the
expectation is that this grows rather than that it is finished.
