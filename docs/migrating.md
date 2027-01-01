# Migrating between releases

**Translations** — [한국어](ko/migrating.md)

[`VERSIONING.md` §5](../VERSIONING.md#5-what-10-would-mean) condition 4 for 1.0 is
that **a migration guide exists for every Breaking change since 0.1**. This is
that guide. It is informative and defines nothing; where it and
[`spec.md`](../spec.md) disagree, `spec.md` wins. This English text is the
authoritative version of this file.

**Only changes that invalidate something appear here.** A release usually carries
several changes and most of them cost an implementer nothing — a new rule that no
conforming implementation was already contradicting is something to implement,
not something to migrate. What earns an entry below is
[`GOVERNANCE.md` §3](../GOVERNANCE.md#3-classes-of-change)'s Breaking: *"invalidates
documents or implementations that previously conformed"*. For everything a release
added, [`CHANGELOG.md`](../CHANGELOG.md) is the record.

| from → to | what breaks | whom it reaches |
|---|---|---|
| 0.1.1 → 0.2.0 | **`whitespace` narrowed** to a space and a tab (RFC 0130) | every **L1** implementation that trims a recorded string |

No document is invalidated by anything below. Every document that conformed at
0.1 still conforms; what changed is the tree one of them denotes.

## 0.1.1 → 0.2.0 — `whitespace` narrowed

[RFC 0130](../rfcs/0130-whitespace-denotation.md) gave §1.3's **whitespace** a
definition: a space (U+0020) or a tab (U+0009), and no other character. Five
normative rules consume the word and **none of them changed** — only what they
denote.

### Why it is in this guide

Because it was measured to invalidate a conforming implementation, which is the
only test GOVERNANCE.md §3 offers. The reference implementation passed **54 of
54** at 0.1.1. Against 0.2.0's suite it gave **55 of 58** and had to change four
trims to reach 58
([`mindmapmd` 5183a81](https://github.com/mindmapmarkdown/mindmapmd/commit/5183a81)).
An implementation that conformed before the narrowing did not conform after it.

### What to change

**Replace every wide trim with a narrow one.** The failure is not in a rule, it
is in whatever function your language calls `trim`. JavaScript's
`String.prototype.trim()` removes **21 characters** beyond a space, a tab, and
the two line-ending characters:

```
U+000B U+000C U+00A0 U+1680 U+2000 U+2001 U+2002 U+2003 U+2004 U+2005 U+2006
U+2007 U+2008 U+2009 U+200A U+2028 U+2029 U+202F U+205F U+3000 U+FEFF
```

Python's `str.strip()`, Go's `strings.TrimSpace`, and Rust's `str::trim` each
remove their own wider set. Any of them, used where `spec.md` says *whitespace*,
silently destroys a character the document meant — in **both** directions, since
the same trim runs on the way out.

Every place a **recorded string** (`E-10`) is trimmed needs the narrow one. In
the reference implementation that was four:

1. a node's `label`, from an ATX heading (`E-4`);
2. a node's `label`, from a setext heading;
3. a node's `label`, from a list item;
4. a fenced code block's **info string**, which is recorded `source` and is
   written back as part of the fence line (`L-11`, `P-9`).

A content block's `source` was already narrow there, which is how the defect
stayed hidden: a label one line above a paragraph lost U+00A0 while the
paragraph kept it.

### The second cause, which is not a trim

A CommonMark library may apply a wide trim of its own before you see the
document. `commonmark.js` parses a paragraph's inlines out of
`_string_content.trim()`, so **a paragraph holding nothing but U+00A0 arrives
with no inline children** — indistinguishable, to a naive check, from a
paragraph that a link reference definition emptied. The reference implementation
read the text after the list marker as a definition and refused the document
citing `S-7`.

The document tells the two apart, and the test does not need your parser's help:
a link reference definition is `[label]: destination` and can never consist only
of characters a wide trim removes, so **a raw source that is non-empty and trims
to nothing is a paragraph the library emptied**, not a definition.

Check your own library rather than assuming this one is the only affected port.
Whether `cmark` does the same has not been measured.

### How to tell you are done

Three examples in §2.6 of 0.2.0's `spec.md` are the ones the reference
implementation failed. Run the suite: 58 of 58, against
`examples/examples.json` from the 0.2.0 release or later
([`VERSIONING.md` §4](../VERSIONING.md#4-what-a-conformance-claim-cites) requires
a claim to name the release it was tested against).

### What this change is not

It is **not** a change to what conforms as a document, and **not** a reason to
re-lift a corpus for validity. Every document that was a conforming document
before is one after. A document containing U+00A0 at the edge of a label now
denotes a *different tree* than it did at 0.1.1 — the tree that keeps the
character — and that is the whole of the breakage.

## What the same release added and did not break

Recorded here because the absence of an entry above should be a finding rather
than an oversight. Both were measured, not assumed.

**[RFC 0110](../rfcs/0110-subtree-exchange.md) — Chapter 3 and the `X` family.**
Four new rules, all of them obligations on an **L2** implementation. L0 and L1
are untouched, and no implementation claims L2 — §1.2.4's first two L2 operations
have no rules at all, which is itself
[an open proposal](https://github.com/mindmapmarkdown/spec/pull/136). Nothing
that conformed stopped conforming; there is work to do at L2, not a migration.

**[RFC 0114](../rfcs/0114-rejection-examples.md) — `L-15` and the eleven
rejection cases.** `L-15` forbids an L1 implementation to assign a tree to a
document that is not a conforming document, which reads like the shape of
requirement that invalidates somebody. Measured, it invalidated nobody: the
reference implementation refused **all eleven** cases with no change to its
source — the pull request that added them
([`mindmapmd#35`](https://github.com/mindmapmarkdown/mindmapmd/pull/35)) touched
only `test/`. One case is refused through `S-7` where it is written for `S-8`,
which is a correct verdict reached through another rule and is why the suite
records the rule a refusal reported rather than requiring it.

## A note on how 0130's class is recorded

RFC 0130 was filed, reviewed, and accepted as **Normative**, and its header still
says so. The measurement above is GOVERNANCE.md §3's definition of Breaking, and
§3 adds that *"when the class is disputed, it is treated as the more restrictive
of the two"* — so it is treated as Breaking here, and this guide is what that
costs.

Two things follow, and a third does not.

**The release number is unaffected.**
[`VERSIONING.md` §3](../VERSIONING.md#3-before-10) makes a Breaking change before
1.0 a **MINOR** bump. 0.2.0 would have been 0.2.0 under either class, and
[§7](../VERSIONING.md#7-yanking) forbids re-tagging a release in any case.

**Condition 4 is what the class decides**, and this document is the answer to it
either way. Writing the guide was the cheaper move than litigating the class,
which is why it exists.

**RFC 0130's header is not edited.** A recorded decision is not rewritten after
the fact — that is the whole reason
[`GOVERNANCE.md` §4](../GOVERNANCE.md#4-decision-making) merges rejected RFCs
rather than deleting them. The correction lives here, where it has a
consequence, and not in the header of a decision that was made with the
information available at the time.

---

*This document is licensed under
[CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/). See
[`LICENSE`](../LICENSE) for the licensing of this repository as a whole.*
