# RFC 0117: A level for the Phase 2 → 3 implementation count

**Translations** — [한국어](ko/0117-phase-trigger-level.md). This English text is
the authoritative one; a translation is a reading aid and carries no
normative force, and the decision recorded below is made against this file.

| | |
|---|---|
| **Status** | Accepted |
| **Class** | Normative |
| **Author(s)** | `정제영 <ok@baro.pro>` |
| **Created** | 2026-11-24 |
| **Comment period ends** | 2026-12-08 |
| **Discussion** | <https://github.com/mindmapmarkdown/spec/pull/117> |
| **Supersedes** | — |
| **Superseded by** | — |

## Summary

[`GOVERNANCE.md` §5](../GOVERNANCE.md#5-phase-transitions)'s Phase 2 → 3 trigger
counts *"≥ 3 independent conformant implementations"* and names no conformance
level. §1.2.4 makes the lowest level free — it places L0's requirement on
documents rather than on software — so that count was satisfied before this
specification was written, and is satisfied today by software whose authors have
never heard of it. This RFC pins the count to **L1 or above**, says in the same
place why L0 cannot stand in, and fixes the sense of **"independent"** by
pointing at the definition [`VERSIONING.md`
§5](../VERSIONING.md#5-what-10-would-mean) condition 3 already carries. It also
settles which release a counted claim may name: a claim counts while no Breaking
change has shipped since the release it names.

Nothing in [`spec.md`](../spec.md) changes. No conformance requirement moves, no
implementation changes behaviour, and the generated suite is byte-identical. This
is an RFC because [§9](../GOVERNANCE.md#9-amending-this-document) makes every
change to `GOVERNANCE.md` Normative by declaration — not because anything about
conformance moves.

## Motivation

§5 opens by saying what its numbers are for:

> The point of stating these as numbers is that no one — including the current
> maintainer — gets to decide later that the conditions have not been met.

The Phase 2 → 3 row then reads:

> ≥ 3 independent conformant implementations **and** ≥ 2 organizations depending
> on the specification in production

**"Conformant" names no level, and the lowest level costs nothing.** §1.2.4:

> L0 places its requirement on documents, not on software. … Every existing
> Markdown reader, editor, renderer, and diff tool is therefore an L0
> implementation **without modification**.

So the first conjunct is already satisfied, and always was. Three independent
conformant implementations, under the text as it stands, are any three Markdown
editors. None of their authors has read this specification; that is the *point*
of L0 and it is a feature of the level, not a defect. The defect is counting it.

**The trigger that purports to count implementations therefore counts only
organizations.** The two conjuncts are joined by **and**, so no transition is
owed today, because the second conjunct — ≥ 2 organizations depending on the
specification in production — is not met. That is the only thing keeping §5's
*"the transition is opened as an issue within 30 days"* from being owed already.
A conjunction one of whose terms is permanently true is a conjunction with one
term, and the surviving term measures dependence rather than independent
implementation. Those are different evidence, and the foundation question turns
on the second.

**The opposite misreading is equally available**, which is worse. A maintainer
who did not want to open the evaluation could read "conformant" as the highest
level the specification defines — L2 — and L2 is not written. `spec.md`'s own
header says so: *"The operations of §1.2.4 L2 — diff, merge, and subtree
exchange — are not written."* On that reading the trigger is unreachable until
someone chooses to write them, and §5's number becomes a decision the maintainer
makes by what they decline to write.

Both readings live in one table cell. A condition that can be read as
satisfied-since-forever or as never-satisfiable is not a number, and §5 says in
its first sentence that being a number is the whole job.

**What happens if nothing is done.** The second conjunct is eventually met,
someone opens the transition issue, and the project discovers at that moment that
it never agreed what the first conjunct meant — with the foundation question, the
most consequential governance decision the project has, resting on the
disagreement. The time to settle an argument about a threshold is before anyone
has an interest in its outcome.

**Why now, and why separately.** The twin defect in [`VERSIONING.md`
§5](../VERSIONING.md#5-what-10-would-mean) condition 3 — *"at the level each
claims"*, with no floor — was found first and is fixed in
<https://github.com/mindmapmarkdown/spec/pull/116> as a **Clarifying** change
under [§3](../GOVERNANCE.md#3-classes-of-change). This one could not ride along:
§9 makes changes to `GOVERNANCE.md` Normative and requires an RFC, so it gets
one. The two are the same mistake in two documents and should land with the same
answer — which is an argument for this RFC rather than against it, because the
standing warning in this repository is that the same thing stated in two places
will eventually disagree.

## Detailed design

Two changes to [`GOVERNANCE.md` §5](../GOVERNANCE.md#5-phase-transitions).
Nothing else in the repository is touched.

### The table row

The Phase 2 → 3 row becomes — shown as source, because the links in it are
written relative to `GOVERNANCE.md` rather than to this file:

```markdown
| **Phase 2 → 3** | ≥ 3 independent implementations conformant at **L1 or above**, **and** ≥ 2 organizations depending on the specification in production | Transfer to a neutral foundation is formally evaluated and the evaluation is published, whatever its outcome. |
```

The count stays at three. The second conjunct is untouched. The action is
untouched.

### The note below the table

§5 already carries a paragraph under its table fixing the sense of `"External"`
for the Phase 0 → 1 trigger. Three paragraphs join it in the same role — fixing
the terms the table uses, in the one place the table is read:

```markdown
"Independent" has the sense [`VERSIONING.md`
§5](VERSIONING.md#5-what-10-would-mean) condition 3 gives it: written by people
who did not write the specification. An implementation counted here must also
state the level and the release it claims, which §1.2.4 and [`VERSIONING.md`
§4](VERSIONING.md#4-what-a-conformance-claim-cites) already require of any
conformance claim. A count of implementations that have claimed nothing is not a
number, and the first sentence of this section says why that matters.

**L1 or above**, because §1.2.4 places L0's requirement on documents rather than
on software, and says what follows from that: every existing Markdown reader,
editor, renderer, and diff tool is an L0 implementation *without modification*. A
count that admitted L0 was met before this specification was written.

A claim counts **while it is still true of the current release** — while no
Breaking change has been released since the release the claim names. From 1.0
onward that is readable from the number, because [`VERSIONING.md`
§2](VERSIONING.md#2-the-number) gives a Breaking change a MAJOR bump, so a claim
counts within its own MAJOR. During 0.x it is readable from
[`CHANGELOG.md`](CHANGELOG.md), because [`VERSIONING.md`
§3](VERSIONING.md#3-before-10) gives a Breaking change a MINOR bump there while
§2 gives MINOR to Normative changes as well, so the number alone cannot tell the
two apart. A PATCH release, and a MINOR release from 1.0 onward, never un-count a
claim: §2 defines both as changes nothing that conformed stops conforming to.
```

### Which release a claim may name

[`VERSIONING.md` §4](../VERSIONING.md#4-what-a-conformance-claim-cites) requires
a claim to name a level **and a release**, and a Phase 2 → 3 count is taken at a
moment in time, so the two can be years apart. The third paragraph above settles
which claims are still live at that moment, and this is the reasoning for it.

The count measures one thing: that this specification can be implemented,
independently, from its own text. A claim says that about the release it names
and about nothing else. What decides whether it still says it about the text the
project publishes today is therefore not the claim's age but whether anything
since has broken it — and [`VERSIONING.md` §2](../VERSIONING.md#2-the-number)
already has the word for that, defining a Breaking change as one where
*"documents or implementations that conformed no longer do"*. So the rule is not
a new judgment; it is §2's own definition applied to a count.

This is deliberately not a treadmill. A PATCH release never un-counts a claim,
and neither does a MINOR release from 1.0 onward, because §2 defines those as
changes nothing that conformed stops conforming to. The count resets when, and
only when, the claims it rests on have stopped being true — which is the moment
at which a count of implementations would otherwise start overstating what the
project has.

Reading it costs no judgment at count time. From 1.0 the MAJOR numbers decide
it. During 0.x [`CHANGELOG.md`](../CHANGELOG.md) decides it: [`VERSIONING.md`
§6](../VERSIONING.md#6-release-procedure) makes a dated entry a condition of
releasing, and the entries name their class under [`GOVERNANCE.md`
§3](../GOVERNANCE.md#3-classes-of-change), so whether a Breaking change shipped
between two releases is a published fact rather than a question put to whoever
is counting. [`VERSIONING.md` §7](../VERSIONING.md#7-yanking) keeps the release a
claim names readable forever, which is what makes an old claim checkable at all.

The 0.x case is not hypothetical. Nothing in the §5 table gates Phase 2 → 3 on
1.0, so the trigger can in principle fire before this specification has a 1.0 —
and §3 gives Breaking changes a MINOR bump below it. A rule stated only in terms
of MAJOR would have had nothing to say exactly where the specification moves
most.

### Requirement language

This change states no requirement on an implementation or on a document, so it
carries no RFC 2119 keyword. The template asks for *"the normative requirements,
in RFC 2119 language, written as they would appear in spec.md"*, and the honest
answer is that there are none: the text being changed is a phase trigger in a
governance document, not a rule in the specification. §9's definition of
Normative is *"changes to this document"* — a statement about process, not about
conformance.

### The round-trip consequence

None. Lift, canonical projection, and the mutual-inverse requirement of §1.2.4 L1
are untouched, as is every rule in Chapter 2.

### How it is tested

`tools/check-links.mjs` covers the relative links the new paragraphs add and
fails on a broken anchor, which is the whole of what is mechanically checkable
here. The condition itself is tested by being evaluated: when the second conjunct
is met, the count is taken against published claims that each name a level and a
release, and either three such claims exist or they do not. That is the property
this RFC buys, and it is the property the text does not have today.

`node tools/extract-examples.mjs --check` reports no drift, because `spec.md` is
not touched and the suite is generated from it.

### Interaction with existing text

- **§1.2.4** is cited, not changed. The levels, their requirements, and their
  cumulative ordering all stand.
- **`VERSIONING.md` §5 condition 3** receives the same floor in
  <https://github.com/mindmapmarkdown/spec/pull/116>. If that pull request is
  rejected, this RFC still stands on its own reasoning, but the two documents
  would then disagree about whether L0 counts — a reason to decide them together,
  and the reason this RFC names the dependency rather than assuming it.
- **`VERSIONING.md` §5 condition 3 does not get this RFC's release rule**, and
  gets a stricter one in <https://github.com/mindmapmarkdown/spec/pull/118>. The
  two counts measure different things. This one measures an ecosystem fact — that
  the specification *has been* implemented independently — which a later Normative
  release does not undo, so a claim here survives everything short of a Breaking
  change. Condition 3 measures whether the text about to be frozen as 1.0 passes,
  and conditions 1 and 2 close the rule set and require every rule to have an
  example, so there a pass against an earlier suite is a pass against fewer
  examples. Its rule is therefore the whole suite rather than the Breaking line:
  identical `examples/examples.json`, or the claim does not count. The same
  question, answered twice, because the answers belong to different questions.
- **`VERSIONING.md` §4** is cited for what a conformance claim must name. It is
  not restated here, because a procedure stated in two files is a procedure that
  will disagree with itself.
- **§5's 30-day clause** is untouched, and is why the change matters: it is what
  the trigger fires.

## Alternatives

**Do nothing.** The strongest argument for it is that the trigger is harmless
today, because the second conjunct blocks it. That is exactly the problem — it is
harmless because it is inert. When the second conjunct is met, the first will be
read for the first time by people with an interest in the answer, and both
readings will be available to them. §5's first sentence is a commitment not to
leave the project in that position. Doing nothing also leaves this document
disagreeing with `VERSIONING.md` once PR #116 lands.

**Require L2 instead of L1.** Rejected on two grounds. §1.2.4 L2 is not written,
so the trigger would depend on text that does not exist and could be held shut
indefinitely by not writing it — the same failure as the "highest level"
misreading, made official. And three L2 implementations would be a far higher bar
than 1.0's two at L1, with nothing in §5 or `VERSIONING.md` offering a reason for
the jump. The phase ladder should not be harder to climb than the version it
stands on.

**Say "conformant at the highest level the specification defines".** A
self-updating formula, and attractive for exactly that reason. Rejected because
it silently changes a published trigger's meaning every time a chapter lands: an
implementation that satisfied the trigger in one release could fail it in the
next with no decision having been taken by anyone. §5's numbers exist so that the
condition cannot move under the reader, and a formula that moves on its own is
worse than a number that is wrong, because nobody has to notice.

**Drop the implementation conjunct and keep only the organizations one.** Honest
about the fact that the first conjunct contributes nothing today, and the
smallest possible diff. Rejected because the two conjuncts measure different
things and the foundation question needs both: dependence in production says the
specification is load-bearing, and independent implementation says the
specification is *implementable from its text*. Two organizations could both
depend on the same single implementation, satisfying the surviving conjunct while
demonstrating nothing about the specification — the failure `VERSIONING.md` §5
names in its closing line, *"a specification with one implementation is a
description of that implementation"*, arriving at the foundation stage instead of
at 1.0.

**Raise the count instead of naming a level** — say ≥ 5 rather than ≥ 3.
Rejected: five implementations of nothing is still nothing. The defect is the
unit, not the quantity.

**Define `"independent"` here in full, and have `VERSIONING.md` point at
`GOVERNANCE.md` instead** — reversing the direction of the reference.
Defensible: this is the document where procedure lives, and the roles and the
change classes already work that way. Rejected for this RFC because the
definition is load-bearing in `VERSIONING.md` §5 condition 3, where it is
already written as prose that a reader meets in context, and moving it would
edit a document this RFC otherwise leaves alone. Either direction removes the
duplication, which is the part that matters; if a later RFC rearranges what the
two documents own, the reference moves with it.

**Count a claim against any release, however old.** The simplest rule, and it
needs nothing further written: interoperability demonstrated at `0.3.0` was
still demonstrated. Rejected because [`VERSIONING.md`
§2](../VERSIONING.md#2-the-number) defines a Breaking change as one where
*"documents or implementations that conformed no longer do"* — so once one has
shipped, a claim against the release before it is a claim about a text the
project no longer publishes. The count would go on proving that the
specification is implementable from its text, about text nobody is being asked
to implement.

**Count a claim within the current MAJOR.** This was the author's recorded lean
when the question was opened as blocking, and it is wrong for a reason the
question itself supplied. §3 gives a Breaking change a MINOR bump below 1.0, and
nothing in the §5 table gates Phase 2 → 3 on 1.0 — so during 0.x "the current
MAJOR" is every release there has ever been, and a claim against `0.1.0` would
count at `0.9.0` across eight Breaking releases. That is this RFC's own defect
one level down: a condition whose letter is met by something that demonstrates
nothing. It is recorded here rather than quietly dropped, because an RFC that
hides which of its author's answers it threw away is harder to argue against.

**Prior art.** OPML has neither conformance levels nor a phase ladder, so it
offers nothing here. The standards bodies that gate advancement on
implementations all gate on *independent, interoperating* ones rather than on
"conformant" unqualified: the IETF requires, for Internet Standard, at least two
independent interoperating implementations with operational experience, and the
W3C's Candidate Recommendation exit criteria are stated as implementation
experience of the specification's features. Neither could count an
implementation that satisfies a level placed on documents instead of on software,
because neither has such a level. This specification does have one, deliberately
(§1.4.1) — which is exactly why its own counts have to name a floor.

## Unresolved questions

**Nothing blocking.** Which release a counted claim may name was opened as
blocking in this RFC's first revision, and is answered in *Which release a claim
may name* above — on the same day, before any comment had been made against it.
The two answers recorded there as defensible are both rejected in *Alternatives*,
and the rule that replaced them was neither of them: it came out of reading §3,
which gives a Breaking change a MINOR bump below 1.0 and so sinks the author's
own lean. The fourteen days now run against text that says what it means, which
is what [`GOVERNANCE.md` §4](../GOVERNANCE.md#4-decision-making)'s lazy
consensus needs of the thing it counts silence against. The empty *Decision and
rationale* below is the template's, and stays empty until the period ends.

**Not blocking.**

Whether the floor should be revisited once L2 becomes testable. [RFC
0110](0110-subtree-exchange.md) would land Chapter 3 and one of L2's three
bullets; diff and merge need an RFC each. When all three are written and the
suite can decide them, a later RFC may argue that a Phase 2 → 3 count should want
L2, on the ground that a foundation transfer is about the hard parts. That
argument cannot be made against text that does not exist, so it is not made here
— and `L1 or above` already lets an L2 implementation count.

Whether the project should keep a register of the conformance claims it counts.
Nothing records them today; [`README.md`](../README.md) mentions `mindmapmd` in
prose and nothing else. The trigger can be evaluated without one, because a
published claim is a public fact, but a register would make the count
reproducible by someone who is not the maintainer — the same argument as §5's
first sentence, one level down. Left to a later pull request, which needs no RFC,
because recording facts changes no condition.

## Decision and rationale

**Accepted**, by lazy consensus at the end of the fourteen-day period this RFC
announced when it was filed on 2026-11-24. The period ended **2026-12-08** with
no objection raised. This decision is written on **2026-12-10**, two days after
it: [`GOVERNANCE.md` §4](../GOVERNANCE.md#4-decision-making) says a proposal
with no unresolved objection *"after its comment period is accepted"* and that
*"silence is assent"*, so the acceptance happened on the closing day by the
rule's own terms and what is late is the record rather than the decision. The
record says so instead of back-dating itself, and every number below was taken
on 2026-12-10, because the norm here is to re-measure rather than quote.

**Nobody wrote, and the proposal did not move.** [Pull request
117](https://github.com/mindmapmarkdown/spec/pull/117), the discussion this RFC
names, carries zero comments and zero reviews; the only thing filed in the whole
fourteen days was [issue
124](https://github.com/mindmapmarkdown/spec/issues/124), by the maintainer,
about an undefined term elsewhere. One revision landed inside the period —
`5907e96` on 2026-11-26 — and it only **added** a bullet to *Interaction with
existing text*, recording that [`VERSIONING.md`
§5](../VERSIONING.md#5-what-10-would-mean) condition 3 gets a stricter rule and
where. It renamed nothing, required nothing, and changed no word of the
proposal. So, unlike RFC [0114](0114-rejection-examples.md) — where an answer
renamed a rule §2 says may be cited, and the fourteen days were re-run from it —
the period was not re-run here, and 2026-12-08 is the date it ended.

### Why this outcome

**The two documents now agree, which this RFC asked not to be assumed.** Its
*Interaction with existing text* named two dependencies rather than taking them
for granted, and both have since landed. `VERSIONING.md` §5 condition 3 reads
*"Two independent implementations pass at L1 or above"* ([pull request
116](https://github.com/mindmapmarkdown/spec/pull/116)) and carries the
whole-suite release rule ([pull request
118](https://github.com/mindmapmarkdown/spec/pull/118)). Accepting this states
the L1 floor in both of the places that count implementations, which was the
point of naming the dependency.

**It costs no implementation anything.** `node tools/extract-examples.mjs
--check` reports no drift and `node tools/check-links.mjs` passes, both run
today. `spec.md` is not in the diff, so no rule of Chapter 2 moves and *The
round-trip consequence* holds by construction rather than by measurement.

**The part that can decay is the count, which this RFC does not record.** It
pins what the count admits and leaves a register of claims to a later pull
request. Until there is one, the trigger's state is readable only by doing what
was done below — which is the argument that question already makes against
itself.

### Measured again on the day, not quoted

The row being replaced reads today word for word as *The table row* quotes it,
and the paragraph the three new ones join is there: `GOVERNANCE.md` carries one
paragraph under §5's table fixing the sense of `"External"` for the Phase 0 → 1
trigger, which is exactly the role the new paragraphs take.

**The measured effect of this RFC is to move the Phase 2 → 3 count from met to 0
of 3.** Under the wording being replaced the count was already satisfied: §1.2.4
makes every existing Markdown reader, editor, renderer and diff tool an L0
implementation *without modification*, and their authors are independent in
precisely the sense required — people who did not write this specification. One
claim exists in the form [`VERSIONING.md`
§4](../VERSIONING.md#4-what-a-conformance-claim-cites) requires: `mindmapmd`'s
README states *"Mindmap Markdown 0.1.1, level L1"*. It clears the floor this RFC
sets and still counts for nothing, because every commit carrying content in that
repository is this specification's author's. So the number this RFC leaves on
the table is **0**, and that is the correction it was written to make — worth
stating as a number rather than as an argument.

### What re-measuring found that this RFC did not

**Condition 3's whole-suite test is already failing, for a reason it was not
written to catch.** Pull request 118 stated it as: a claim counts when
`examples/examples.json` for the release it names is identical to the one 1.0
ships. Measured today against the `v0.1.1` tag, that file differs by 108
insertions and 108 deletions, and **every one of them is a `start_line` or
`end_line`**. All 54 examples' `markdown` and `tree` are byte-identical, and
there were 54 then and 54 now; the file moved because landing Chapter 3 on
2026-12-03 pushed the later examples down `spec.md`. So the one L1 claim in
existence already fails condition 3's test, and it fails on provenance metadata
that says nothing about what the implementation ran.

Nothing in that touches what is accepted here — it is condition 3's text, not
this RFC's — and it sharpens this RFC's own choice. This RFC deliberately took
the Breaking line rather than the whole-suite rule, and the 2026-11-26 revision
wrote down why. Today shows the whole-suite rule is stricter than its author
intended: line numbers trip it. The repair is to compare the examples rather
than the file — `markdown`, `tree` and kind — and both 116 and 118 landed as
`docs:` pull requests without an RFC, so how to grade a condition 3 edit already
has a precedent.

**The document this RFC's third paragraph relies on is missing its largest
entry.** That paragraph makes [`CHANGELOG.md`](../CHANGELOG.md) decide the 0.x
case, because [§6](../VERSIONING.md#6-release-procedure) makes a dated entry a
condition of releasing and the entries name their class, so whether a Breaking
change shipped is *"a published fact rather than a question put to whoever is
counting."* Measured: the only entry under `## Unreleased` since `v0.1.1` is the
Editorial version-row fix of 2026-11-18. Chapter 3 — Normative, eighty-five
lines of `spec.md` and a regenerated suite — landed in `56894ff` on 2026-12-03
and recorded nothing.

The mechanism survives that, because §6 makes the entry a condition of
**releasing** rather than of merging, so the gap has to close before 0.2.0
ships. What is missing is anything that checks it. `tools/check-version-row.mjs`
compares the **Version** row against the newest release heading and asks nothing
about whether `main`'s changes are recorded — the same shape of hole it was
written to close one row over. This RFC is what makes that load-bearing beyond
release notes: it puts a governance trigger on the same file.

### What landing this requires in `GOVERNANCE.md`

- §5's Phase 2 → 3 row becomes the row given in *The table row*. The count stays
  at three, the second conjunct is untouched, and the action is untouched.
- The three paragraphs of *The note below the table* join the `"External"`
  paragraph beneath §5's table.
- Nothing else moves. `spec.md`, `VERSIONING.md`, `examples/examples.json` and
  the generated suite are not in that diff.
- `node tools/check-links.mjs` must pass over the five new anchors —
  `VERSIONING.md` §2, §3, §4 and §5, and `CHANGELOG.md` — all of which exist
  today.

That landing is a separate change and is graded on its own.
[§9](../GOVERNANCE.md#9-amending-this-document) makes it Normative, and this
document is the RFC it requires.

### The questions this decision leaves open

Both *Not blocking* questions survive. One has had its ground move.

**Whether the floor should be revisited once L2 becomes testable.** The question
was written while Chapter 3 was a proposal. It landed on 2026-12-03, so
`spec.md` now states one of L2's three requirements — lifting and projecting a
proper subtree — and the other two, diff and merge, still need an RFC each. The
argument the question defers can be made when all three are written; `L1 or
above` already admits an L2 implementation, so nothing waits on it.

**Whether the project should keep a register of the claims it counts.** Taking
the count today is what a register would have made unnecessary: it took one
README and the commit authorship of one repository. That is cheap at one claim
and not reproducible by anyone who is not the maintainer, which is the
question's own argument, one level down. Still a later pull request, and still
needing no RFC, because recording facts changes no condition.
