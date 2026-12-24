# RFC 0130: What `whitespace` denotes

**Translations** — [한국어](ko/0130-whitespace-denotation.md). This English text is
the authoritative one; a translation is a reading aid and carries no
normative force, and the decision recorded below is made against this file.

| | |
|---|---|
| **Status** | Accepted |
| **Class** | Normative |
| **Author(s)** | `정제영 <ok@baro.pro>` |
| **Created** | 2026-12-10 |
| **Comment period ends** | 2026-12-24 |
| **Discussion** | <https://github.com/mindmapmarkdown/spec/pull/130> |
| **Supersedes** | — |
| **Superseded by** | — |

## Summary

[`spec.md` §1.3](../spec.md#13-terminology) gains one definition: **whitespace**
is a space (U+0020) or a tab (U+0009), and no other character. Five normative
places in `spec.md` turn on the word and none of them is edited — the definition
is the whole change. A non-breaking space, an em space, a zero-width no-break
space and every other Unicode space character become ordinary content: they are
kept in a `label`, they do not make a line "end in whitespace", and they are not
counted as columns.

## Motivation

[spec#124](https://github.com/mindmapmarkdown/spec/issues/124) asked the
question. This section re-measures it rather than quoting it, and the
measurement differs from the issue's in two ways that matter.

### The word is used normatively in five places, not four

The issue named four. Measured against `spec.md` at `495bf57`, reading
`*(Informative)*` headings as covering their sections per
[§1.2.2](../spec.md#122-normative-and-informative-material):

| Where | What it does with whitespace |
|---|---|
| §2.2, the **info string** definition | **trims** — *"the rest of the opening fence line as written, with leading and trailing whitespace removed"* |
| §2.5, **P-8** | **forbids** — *"No line may end in whitespace, except a content line of a code block"* |
| §2.6, **E-4** | **trims** — `label` is the inline content *"with leading and trailing whitespace removed"* |
| §2.6, **E-10** | **measures** — *"n columns of leading whitespace are removed, a tab advancing to the next multiple of four as CommonMark counts it"* |
| §2.6, **E-10** | **forbids** — *"No line of a recorded string may end in whitespace, except a content line of a code block"* |

Two of these the issue did not name: the **info string** definition in §2.2,
which is a second trim nobody had counted, and **E-10's column arithmetic**,
which is the same rule as the prohibition the issue did quote but a different
operation. The issue's fourth item, §2.4.1's table row, sits under an
`*(Informative)*` heading and is a restatement, not a use.

### There is no term to inherit

[§1.5.1](../spec.md#151-commonmark) is the argument for taking CommonMark's
answer — *"this specification defines no Markdown grammar and changes none of
CommonMark's parsing rules"*. It does not reach these five, because a trim of a
`label`, a prohibition on a recorded string and a column count are this
specification's own operations rather than CommonMark parsing rules.

And read at the source, **CommonMark 0.31.2 does not define a bare
`whitespace`.** It defines *"A space is U+0020."*, *"A tab is U+0009."*, and a
wider class it names **Unicode whitespace character** — the `Zs` category plus
tab, line feed, form feed and carriage return. So "inherit CommonMark's meaning"
is not a possible answer as stated; it is a choice between two defined terms.

What CommonMark does do is choose between them **by purpose**, and all three of
its trimming rules choose the narrow one:

| CommonMark 0.31.2 | its words |
|---|---|
| a paragraph's raw content (§4.8) | *"removing initial and final spaces or tabs"* |
| an ATX heading's raw contents (§4.2) | *"stripped of leading and trailing space or tabs"* |
| a fenced block's info string (§4.5) | *"trimmed of leading and trailing spaces or tabs"* |

*Unicode whitespace character* is used for inline delimiter flanking, where the
question is what a human reads as a word boundary. Not for trimming.

### What it costs today, measured

Against `mindmapmd` at `f77926c` with `commonmark` 0.31.2 — the reference
implementation, and the only implementation there is. It carries **three**
trims, and they do not agree:

| in `src/lift.js` | what it removes | which answer |
|---|---|---|
| `trimLines`, line 288 — `/[ \t]+$/gm` | space, tab | narrow |
| `labelOf`, line 386 — `.trim()` | JavaScript's whole set | wide |
| the info string, line 248 — `.trim()` | JavaScript's whole set | wide |

Measured behaviour, `lift` then `project`:

| document | result |
|---|---|
| `- ␠<U+00A0>x` | well-formed, projects to `- x` — **the character is deleted and nothing reports it** |
| `- ␠x<U+00A0>` | well-formed, projects to `- x` — same |
| `- ␠<U+FEFF>x` | well-formed, projects to `- x` — same, and U+FEFF is not even `Zs` |
| `- ␠<U+2003>x` | well-formed, projects to `- x` — same |
| `<U+00A0>h` (a paragraph) | round-trips **byte for byte** — because `trimLines` is narrow |
| `- ␠<U+00A0>` | **refused**, citing `S-7` |

The first four are silent losses. [`S-7`](../spec.md#24-well-formed-trees)
cannot see them, because lift applies the same wide trim in both directions, so
the round trip closes on a document the author did not write. The fifth case
round-trips correctly through the *same implementation* on the *same character*,
which is the disagreement between `trimLines` and `labelOf` showing through.

The sixth is the one with a second consequence: a Markdown document reaches
`S-7`, which falsifies one cell of RFC 0114's *Motivation* §3 table, as that
RFC's decision already records.

### The three candidate sets are far apart

Every row measured, not quoted:

| character | space or tab | CommonMark *Unicode whitespace* | `Zs` only | JS `.trim()` | Python `.strip()` |
|---|---|---|---|---|---|
| U+0020 space | **yes** | yes | yes | yes | yes |
| U+0009 tab | **yes** | yes | — | yes | yes |
| U+000A, U+000C, U+000D | — | yes | — | yes | yes |
| U+000B line tabulation | — | — | — | yes | yes |
| U+00A0 no-break space | — | yes | yes | yes | yes |
| U+1680, U+2000–U+200A, U+202F, U+205F, U+3000 | — | yes | yes | yes | yes |
| U+2028, U+2029 | — | — | — | yes | yes |
| U+001C–U+001F, U+0085 | — | — | — | — | yes |
| U+FEFF | — | — | — | **yes** | **no** |

`.trim()` is **23** characters wider than *space or tab*, **8** wider than `Zs`
alone, and **4** wider than CommonMark's *Unicode whitespace character*. The
issue reported the second number against the first; both are in the table above.

The last row is the argument against ever writing "whatever the host language
trims": JavaScript and Python disagree with each other on U+FEFF, in opposite
directions, and a specification that does not name its own set inherits that
disagreement as a conformance difference between two implementations of itself.

### What happens if nothing is done

Two conformant implementations in two languages give different trees for a
four-keystroke document, and the specification has no sentence either of them
is wrong against. That is the defect this project exists to remove, and
[§1.4.3](../spec.md#143-conformance-must-be-decidable) says a requirement whose
conformance cannot be decided is not a requirement.

## Detailed design

### The definition

Added to [§1.3](../spec.md#13-terminology) as its **first** entry, before
**document**. §1.3's opening note says terms are defined in dependency order and
that *"the last two entries are pointers rather than definitions"*; first
position satisfies both — this definition depends on nothing, and the note about
the last two stays true.

```markdown
**whitespace** — A space (U+0020) or a tab (U+0009), and no other character.
Where this specification trims, forbids, measures, or tests whitespace, it
means those two characters and no others.
```

And immediately below it, informative:

```markdown
*(Informative)* CommonMark defines a wider class, *Unicode whitespace
character* — the Unicode `Zs` category plus tab, line feed, form feed and
carriage return — and uses it for inline delimiter flanking, where the question
is what a reader sees as a word boundary. Its three trimming rules, for a
paragraph's raw content, an ATX heading's raw contents, and a fenced block's
info string, all say *spaces or tabs*. This definition is that same choice, so
that no rule here reaches wider than the substrate it reads. A host language's
own trim is not a substitute for it: JavaScript's `String.prototype.trim()`
removes U+FEFF and Python's `str.strip()` does not, and both remove the whole
`Zs` category.
```

### Nothing else is edited

The five sites in the table above keep their present wording. That is the point
of answering it in §1.3 rather than beside `E-4`: five sites given five
sentences are five sentences that will drift, and the issue's own
under-count — two uses nobody had noticed — is the evidence that they already
had.

What each then means:

| | with the definition |
|---|---|
| the info string (§2.2) | agrees with CommonMark §4.5 exactly, rather than by luck |
| `P-8` (§2.5) | a line may end in U+00A0; it may not end in a space or a tab |
| `E-4` (§2.6) | a `label` keeps every space character except a leading or trailing space or tab |
| `E-10`'s arithmetic (§2.6) | the only character it must expand is the tab, which it already names |
| `E-10`'s prohibition (§2.6) | as `P-8` |

`E-10`'s arithmetic is the strongest internal evidence that this was the
intended reading all along: it already names *"a tab advancing to the next
multiple of four as CommonMark counts it"* and names no other character. Under
the wide reading, a column count over whitespace would have to say what column
U+3000 advances to — a question CommonMark answers for the tab and for nothing
else.

### Requirement language

This change carries **no RFC 2119 keyword**. It is a definition, and the
requirements that consume it — `E-4`, `E-10`, `P-8` — already carry their own
`MUST`. The template asks for *"the normative requirements … written as they
would appear in spec.md"*; the honest answer is that the requirements do not
change, only what they denote. The class is Normative under
[`GOVERNANCE.md` §3](../GOVERNANCE.md#3-classes-of-change) because trees that an
implementation produces today stop being the trees the specification prescribes.

### Worked examples

Both go in §2.6 beside `E-4`, in the `example` form
[CONTRIBUTING.md §6](../CONTRIBUTING.md) defines. **This RFC writes the
character as `<U+00A0>` rather than literally**, because an invisible character
in a document that is reviewed in a diff is the hazard this RFC exists to name;
the change that lands these examples substitutes the real code point in
`spec.md`, and the JSON half carries it as the escape `\u00a0` where it is
readable in the source either way.

A label keeps a non-breaking space:

    ````example
    - <U+00A0>x
    .
    {"content":[],"children":[
      {"kind":"item","label":"\u00a0x","content":[],"children":[]}]}
    ````

The character sits between the marker's space and `x`. The label keeps it, and
the document is canonical: projecting the tree gives the same bytes back. Today
the reference implementation gives this document the label `x`.

A line may end in one:

    ````example
    - x<U+00A0>
    .
    {"content":[],"children":[
      {"kind":"item","label":"x\u00a0","content":[],"children":[]}]}
    ````

`P-8` and `E-10` do not forbid this line, because U+00A0 is not whitespace. This
is the case the current implementation gets wrong in the direction nothing
detects: it is deleted, the projection round-trips, and `S-7` is satisfied.

A third case belongs in the suite and cannot safely be written there yet: a
label whose source ends in a literal **space**, which must trim to a label
without one. A trailing space inside a fenced block in `spec.md` is removed by
ordinary editors and by many `git` configurations, so the example would silently
become the wrong example. This is recorded under *Unresolved questions* rather
than worked around, because the fix belongs to the extractor.

### The round-trip consequence

For a document containing no Unicode space character outside *space or tab*:
**none**. Every example in the suite is such a document — all 54 of them —
which is why `extract-examples --check` reports no drift and the whole suite
passes unchanged.

For a document that does contain one, the round trip is **repaired**. Today
`- ␠<U+00A0>x` lifts to a tree whose label is `x`, projects to `- x`, and lifts
again to the same tree, so `S-7` is satisfied while a character the author typed
has been destroyed. With the definition, it lifts to a label of `<U+00A0>x` and
projects back to the bytes it came from.

### Edge cases, and hostile input

- **U+FEFF** at the start of a document is a byte-order mark to some tools and
  content to this specification. It is kept, in a `label` and in a `source`
  alike. This is a change from current behaviour and is deliberate: a
  specification that silently deletes a code point cannot promise a round trip.
- **U+2028, U+2029** are not line endings here —
  [§1.3](../spec.md#13-terminology)'s **document** admits only the three
  CommonMark defines, which `L-14` records as one line feed each. They are
  content, and they are not whitespace.
- **Bidirectional and other format controls** (`Cf`) are content. None of them
  is whitespace, so none of them is trimmed, and a label that renders
  confusingly is a rendering question rather than a conformance one.
- **Bounds.** The set is two code points named literally, so there is nothing
  to enumerate at run time and no table to grow with a Unicode revision. This
  is the whole of this change's answer to [`SECURITY.md`
  §2.2](../SECURITY.md#22-unsafe-requirements-in-the-specification-itself) — an
  implementation that matches two code points cannot be made slow or wrong by a
  pathological input, whereas one that matches a general category inherits
  whatever its platform's Unicode tables do.

### How it is tested

The two examples above, in the suite, decide it for any implementation that runs
the suite. There is no tool-level check to add: the question is what characters
a rule denotes, and the only way to test a denotation is to pass a document
containing the character.

What the suite still cannot test is the trailing-**space** case, for the reason
given above. Until the extractor can carry a trailing space, an implementation
that trims nothing at all passes every example this RFC adds. That is a real
gap and it is named rather than papered over.

### Interaction with existing text

- **§1.5.1** is cited, not changed. This specification still defines no Markdown
  grammar; it names a set CommonMark names too, for the operations CommonMark
  does not perform.
- **§2.2.1's empty-item test** — *"a marker followed only by whitespace opens an
  empty item, and anything else begins content"* — is informative, and its
  reading changes: `- ␠<U+00A0>` becomes an item labelled `<U+00A0>` rather than
  an empty item. That is the right answer, and it is why the sixth measured case
  above stops reaching `S-7`.
- **RFC 0114's *Motivation* §3 table** is unaffected as a record. Its one wrong
  cell is already corrected in 0114's own decision, and the correction stands
  whichever answer this RFC takes.
- **`mindmapmd` [#34](https://github.com/mindmapmarkdown/mindmapmd/issues/34)**
  is the implementation defect this unblocks. Its first cause is the
  `labelOf`/`trimLines` disagreement, and the fix is to narrow `labelOf`. The
  measurement above adds a second site to that issue: the info string at
  `lift.js:248` trims wide too, which nobody had recorded.
- **`spec.md`'s Version row and `CHANGELOG.md`** are not touched by this RFC.
  They are touched by the change that lands it, which needs an entry under
  [`VERSIONING.md` §6](../VERSIONING.md#6-release-procedure) before the next
  release.

## Alternatives

**Do nothing.** The argument for it is that no reported document has been
damaged, and the specification is `Draft`. It loses on the measurement: the
reference implementation deletes a character today, in silence, and `S-7` is
structurally unable to notice, because the loss is symmetric. A round-trip test
that cannot fail on a destroyed character is not evidence, and the project's
central promise is the round trip. Doing nothing also leaves two of the five
uses — the info string and the column arithmetic — undiscovered, since they were
found only by asking the question.

**CommonMark's *Unicode whitespace character*.** The reasonable first reach:
it is a defined term in the substrate, so inheriting it needs no new sentence.
It loses on three counts. First, it deletes characters the author typed —
U+00A0 is `Zs`, so a non-breaking space at the end of a label is destroyed,
and a non-breaking space is overwhelmingly typed on purpose. Second, it still
does not match any host language's trim: four characters apart from
JavaScript's and eight from Python's, so an implementation that reaches for
`.trim()` is still wrong, just less visibly. Third, it breaks `E-10`: a column
count over `Zs` has to say what column U+3000 advances to, and nothing answers
that — so the wider set would require a new arithmetic rule that the narrow
set does not.

**Inherit whatever the host language trims.** Nobody would write this down, but
it is what every implementation does by default, so it deserves a recorded
answer. It is not a specification: measured above, JavaScript removes U+FEFF and
Python does not, and Python removes U+001C–U+001F and U+0085 while JavaScript
does not. Two conformant implementations would disagree on documents either
author could produce by accident.

**Define it five times, beside each use.** Keeps each rule readable on its
own. It loses to the evidence in this RFC's own *Motivation*: the word is used
in five places and two of them had gone unnoticed for the whole life of the
document. Five copies of a definition is five chances to update four of them,
which is the failure [`CLAUDE.md`](../CLAUDE.md) and
[`GOVERNANCE.md`](../GOVERNANCE.md) both warn about for procedure and which
applies identically to denotation.

**Forbid the wider characters instead of defining them as content.** A rule
could say a `label` MUST NOT contain a Unicode space character other than a
space, which removes the ambiguity by removing the documents. It loses because
it makes ordinary CJK and typographic text non-conforming — U+3000 is the
idiographic space and appears in real Korean and Japanese documents — and
because a format whose promise is "your Markdown survives" cannot answer an
awkward character by rejecting the file.

**Prior art.** CommonMark is the relevant prior art and it has already met this
problem: it defines both a narrow and a wide class and assigns them by purpose,
narrow for trimming and wide for word boundaries. This RFC adopts its assignment
rather than inventing one. OPML and JSON Canvas do not meet the problem — both
carry labels as XML or JSON string values, where leading and trailing space is a
serialization question their own container formats answer, not a trim the format
specifies. There is nothing to interoperate with here, which is why this is
settled on CommonMark's terms.

## Unresolved questions

**Blocking — none.** The question the issue asked is answered in full by the
definition, and the two examples decide it for implementers.

**Not blocking: the extractor cannot carry a trailing space.** The suite needs
an example whose Markdown ends a line in a literal space, and `spec.md` cannot
hold one safely today. This is the same machinery RFC 0114's rejection kinds
will touch, so the natural place to fix it is there rather than here. Until then
the trailing-space half of `E-4`'s trim is specified and untested.

**Not blocking: whether `commonmark.js` should be reported upstream.** Measured,
`lib/inlines.js:983` trims a block's string content with `.trim()`, so
`<U+00A0>h` parses to the inline text `h` where CommonMark 0.31.2's §4.8 says
the raw content is `<U+00A0>h`. That looks like a divergence from the quoted
sentence rather than a choice, but this RFC has not checked it against `cmark`,
the reference implementation, and an upstream report should not be filed on one
measurement against one port. It changes nothing here either way: an
implementation that needs the untrimmed text reads it from the document, which
is what `mindmapmd` already does for a `source`.

**Not blocking: whether U+000B, U+2028 and U+2029 should be admissible at all.**
They are content under this RFC, and they are the three characters JavaScript
trims that CommonMark does not treat as whitespace in any sense. Whether a
*document* may contain them is a question for §1.3's **document**, not for this
definition, and no measured document contains one.

## Decision and rationale

**Accepted**, by lazy consensus at the end of the fourteen-day period this RFC
announced when it was filed on 2026-12-10. The period ends **2026-12-24** and
this decision is written the same day, so there is one date to record and not
two. [`GOVERNANCE.md` §4](../GOVERNANCE.md#4-decision-making) accepts a proposal
with no unresolved objection *"after its comment period"* and says *"silence is
assent"*, so the acceptance happens on the closing day by the rule's own terms.
Every number below was taken on that day.

**Nobody wrote, and the proposal did not move.** [Pull request
130](https://github.com/mindmapmarkdown/spec/pull/130), the discussion this RFC
names, carries zero comments and zero reviews. The only issue opened in the
fourteen days is [129](https://github.com/mindmapmarkdown/spec/issues/129), by
the maintainer, about [`VERSIONING.md`
§5](../VERSIONING.md#5-what-10-would-mean) condition 3. This file has one commit
before this one, `cd927f4`, which filed it. With no revision there is nothing to
ask of the period, neither the re-run RFC [0114](0114-rejection-examples.md)
needed nor the additive exception RFC [0117](0117-phase-trigger-level.md) used.

### Why this outcome

**The narrow set is the only one the existing rules already agree with.** This
RFC rested that on `E-10`'s arithmetic, which names the tab and no other
character. `L-10` says it more plainly, and this RFC did not cite it: front
matter is recorded with *"each line's trailing spaces and tabs removed"*. A line
of front matter ending in `<U+00A0>` therefore keeps it. Under a wide reading
`P-8` would forbid the line `L-10` has just recorded, and the document would
have no canonical projection. Under this definition the two rules name the same
two characters, and measured today that document round-trips byte for byte.

**The alternatives fail on the measurement, not on taste.** Doing nothing leaves
the losses below in place where `S-7` cannot see them. CommonMark's *Unicode
whitespace character* deletes a no-break space the author typed, and has the
collision with `L-10` just described. The host language's trim is not one set:
JavaScript's removes U+FEFF and Python's does not, and Python's removes five
characters JavaScript's keeps. Five local definitions would have been one short,
as the next section shows. Forbidding the characters rejects ordinary documents
containing U+3000.

**It costs the suite nothing.** None of the 54 examples and 11 rejection cases
contains a character the candidate sets disagree about.

### Measured again on the day, not quoted

Against `spec.md` at `f302dbc`, and `mindmapmd` at `9f9a3cc` with `commonmark`
0.31.2. `mindmapmd`'s `src/` is unchanged since the `f77926c` this RFC measured,
and [`mindmapmd` 34](https://github.com/mindmapmarkdown/mindmapmd/issues/34) is
still open.

**RFC 0114's landing added no use of the word.** `spec.md` holds 29 occurrences
of `whitespace`, as it did when this RFC was filed, on the same lines of text.

**The character sets are as tabulated.** JavaScript's `.trim()` removes 25 code
points: 23 more than *space or tab*, 8 more than `Zs`, 4 more than *Unicode
whitespace character*. Python's `str.strip()` removes 29, taken on Node 24.16.0
and Python 3.14.4.

**All six documents behave as recorded.** `- <U+00A0>x`, `- x<U+00A0>`,
`- <U+FEFF>x` and `- <U+2003>x` still lose the character in silence, `<U+00A0>h`
still round-trips, and `- <U+00A0>` is still refused citing `S-7`.

**The narrow trim was tried, not only argued for.** In a scratch copy of
`mindmapmd` with every `.trim()` in `src/lift.js` narrowed to a space or a tab,
the first four documents round-trip byte for byte, all 325 of its tests pass,
and all 54 examples lift to their recorded trees.

### What re-measuring found that this RFC did not

None of this changes the definition. Each item corrects something said above,
and the sentences it corrects are left as filed.

**`E-10` uses the word three times, not twice.** Its opening sentence, *"no line
of it keeps more leading whitespace than its first line gave up"*, is normative
and is missing from the *Motivation* table. It states the bound that the counted
sentence then computes, so there are five operations and **six** occurrences.
The definition reaches the sixth without an edit, which is the argument for one
definition made once more by this RFC's own count.

**The suite can carry a trailing space today.** *Worked examples*, *How it is
tested* and *Unresolved questions* all say it cannot. It has been able to since
`6d1025c` on 2026-08-26: `tools/extract-examples.mjs` turns `␣` (U+2423) into a
space, §2.6 documents the convention, and §2.2 has an example whose paragraph
ends in two of them. The gap itself is real. With the trailing trim of a label
removed from the scratch copy, all 54 examples still pass. What is missing is an
example, not machinery.

**Narrowing the trim does not repair `- <U+00A0>`.** *Interaction with existing
text* gives narrowing `labelOf` as the fix, and says the sixth document then
stops reaching `S-7`. The tree it describes is the right one: CommonMark's blank
line holds only spaces or tabs, so this line opens a paragraph and the item is
labelled `<U+00A0>`. But in the scratch copy it is still refused, with the same
message. `commonmark.js` empties that paragraph with its own `.trim()`, and
`lift` then reads the line as a link reference definition. `mindmapmd` 34 had
already recorded this as a second, independent cause.

**CommonMark has a fourth *spaces or tabs* trim.** A setext heading's raw
content (§4.3) is formed by *"removing initial and final spaces or tabs"*, and
this RFC says *"all three"*. The assignment by purpose holds: no trim there uses
the wide class. The informative paragraph proposed for §1.3 repeats the
miscount, so it must not land as written.

**Two smaller corrections.** `labelOf` trims in three places, lines 386, 388 and
394, so `src/lift.js` has four wide trims in two functions, and headings lose
the character as items do. And the narrowness of `trimLines` is not why
`<U+00A0>h` survives: `trimLines` touches only the end of a line, and nothing
trims the start of a `source`. The document that shows its narrowness is
`h<U+00A0>`, which also round-trips.

### What landing this requires in `spec.md`

- §1.3 gains **whitespace** as its first entry, word for word as *The
  definition* gives it.
- The informative paragraph follows it, corrected to count the setext heading
  among CommonMark's *spaces or tabs* trims.
- §2.6 gains the two examples of *Worked examples* beside `E-4`, with the real
  code point in the Markdown half and `\u00a0` in the JSON half.
- §2.6 gains the third example that section deferred, written `- x␣` and lifting
  to the label `x`.
- None of the six normative occurrences is edited.
- `examples/examples.json` is regenerated, going from 54 examples to 57, and
  `CHANGELOG.md` gains an entry under `## Unreleased`.

That landing is a separate change, graded on its own. It is Normative, this
document is the RFC it requires, and
[spec#124](https://github.com/mindmapmarkdown/spec/issues/124) closes with it.
The reference implementation will fail the first two of the three examples until
`mindmapmd` 34 is fixed; it vendors its copies of the suite, so nothing there
breaks before those are updated.

### The questions this decision leaves open

**The trailing-space example is no longer one of them.** It moves to the landing
list above.

**Whether `commonmark.js` should be reported upstream.** Still open, and it now
matters more: its trim is what keeps `- <U+00A0>` refused after the narrowing.
It was not checked against `cmark` today either, so the reason for not filing on
one port stands.

**Whether `- <U+00A0>` should itself be an example.** New today. It is the one
measured document that narrowing the trim leaves wrong, so it separates
implementations the three examples above do not. This RFC did not propose it,
and the landing can weigh it.

**Whether a document may contain U+000B, U+2028 or U+2029.** Unchanged. It is a
question about §1.3's **document**, and nothing here waits on it.
