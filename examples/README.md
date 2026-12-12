# The conformance suite

`examples.json` in this directory is the machine-readable form of the examples
embedded in [`spec.md`](../spec.md). This file specifies the artifact, so that a
consumer can read it without reading the generator.

**It is generated. Never edit it.** It is produced by
[`tools/extract-examples.mjs`](../tools/extract-examples.mjs) from `spec.md`, and
`node tools/extract-examples.mjs --check` fails when the two disagree. A
hand-edit changes the conformance suite without changing the specification, and
the two then disagree silently. See [`CONTRIBUTING.md` §6](../CONTRIBUTING.md).

This document is versioned with the suite — [`VERSIONING.md`
§1](../VERSIONING.md#1-what-is-versioned) versions `spec.md` and the suite
generated from it, and the format the suite ships in is part of what a consumer
pins. It moves to the `conformance` repository when that repository exists.

It is **not normative**. `spec.md` specifies `md ↔ tree`; the file the suite
ships in is neither a document nor a tree. The one part of the format that *is*
about `md ↔ tree` — the tree encoding — is normative, and lives in
[`spec.md` §2.6](../spec.md#26-the-tree-encoding-used-by-examples) as `E-1` to
`E-10`. This was decided in [RFC 0114](../rfcs/0114-rejection-examples.md),
unresolved question 2, which declined a normative format and accepted the
obligation to write this file instead.

## Top-level shape

```json
{
  "_comment": "GENERATED FILE — DO NOT EDIT. …",
  "source": "spec.md",
  "examples": [],
  "rejections": []
}
```

| Member | |
|---|---|
| `_comment` | A warning that the file is generated. Not data; do not parse it. |
| `source` | Always the string `spec.md`. |
| `examples` | Positive cases: an input and the tree it lifts to. |
| `rejections` | Cases whose expected outcome is a refusal. Always present, empty or not. |

A consumer SHOULD ignore a top-level member it does not know.
[`spec.md` §1.4.1](../spec.md#141-backward-compatibility-is-a-requirement-not-a-courtesy) makes
backward compatibility a requirement rather than a courtesy, and that is what
makes adding an array — as `rejections` was added — a compatible change.

## `examples`

One entry per `example` block in `spec.md`, in document order.

| Field | |
|---|---|
| `example` | 1-based counter over `examples` alone. Stable enough to name a test; not an identifier, since inserting an example renumbers the ones after it. |
| `section` | The numbered section the example sits in, as a string — `"2.4"` — or `null`. |
| `heading` | That section's title, or `null`. |
| `start_line`, `end_line` | 1-based lines of the opening and closing fence in `spec.md`. These move whenever anything above them does, and say nothing about the case. |
| `markdown` | The input document, newline-terminated, or `""` for an empty input. |
| `tree` | The tree the input MUST lift to, encoded as `E-1` to `E-10` say. |

Lifting `markdown` must yield `tree`, compared as `E-7` defines equality — no
Unicode normalisation, in either direction, at any point. Projection is checked
the other way round: `tree` in, `markdown` out, compared byte for byte.

## `rejections`

One entry per rejection case, in document order. These say what a positive case
cannot: that the input has **no** tree. Added by RFC 0114.

| Field | |
|---|---|
| `rejection` | 1-based counter over `rejections` alone, deliberately separate from `example` so that adding a case renumbers no positive test. |
| `section`, `heading`, `start_line`, `end_line` | As above. |
| `kind` | `"document"` or `"tree"` — which of the two fields below is present. |
| `markdown` | Present when `kind` is `"document"`: a Markdown document that `L-15` requires an L1 implementation to assign no tree. |
| `tree` | Present when `kind` is `"tree"`: a tree that `S-3` requires an implementation to reject, and not to project. |
| `rules` | The rule labels the case was written for, in order, each matching `^[LSPE]-\d+$`. At least one. |

**`rules` is a record, not a requirement.** A case is satisfied by refusing the
input. An implementation may report any rule, or none; how a refusal is reported
is outside the specification ([`spec.md`
§1.1.2](../spec.md#112-what-this-specification-does-not-define)). One case in §2.4 is the reason the
field is documented this way: measured, the reference implementation refuses it
through `S-7` where the rule it is written for is `S-8` — a correct verdict
reached through the wrong rule. Asserting the label would make that refusal
non-conformant.

So the two test groups a consumer runs are:

- for each `kind: "document"` entry, lifting `markdown` must not yield a tree;
- for each `kind: "tree"` entry, `tree` must be rejected, and projection must not
  be attempted on it.

## Two things the JSON does not carry

**The `→` and `␣` conventions.** In `spec.md` an example's Markdown input writes
a tab as `→` (U+2192) and a space as `␣` (U+2423), where a literal one would not
survive an editor that trims trailing whitespace. Those are conventions of
`spec.md`; the JSON carries the real characters. Do not look for them here, and
do not substitute them back.

**Node identity.** It is not encoded, and the specification does not define it.
See [RFC 0016](../rfcs/0016-remove-node-identity.md).

---

Licensed under Apache-2.0 (see [`LICENSE`](../LICENSE), `examples/**`). The
suite's two licences are split by path, and this file is read in order to
implement against the suite, which is what the Apache patent grant is here for.
