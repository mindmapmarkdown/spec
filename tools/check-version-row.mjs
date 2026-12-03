#!/usr/bin/env node
//
// Keeps spec.md's **Version** row and CHANGELOG.md's newest release heading
// from disagreeing.
//
//   node tools/check-version-row.mjs    check; non-zero on a finding
//
// 0.1.1 was tagged, released, and attached to the GitHub release with a
// spec.md whose header said **Version** 0.1.0. The release commit touched only
// CHANGELOG.md, on the reasoning that spec.md's text had not changed — which
// is true of the rules and false of the row that names which release the rules
// are. Anyone who downloaded v0.1.1's spec.md read that it was 0.1.0.
//
// `Last updated` already has a guard (check-last-updated.mjs) because it went
// stale for three months. This is the same bargain for the row beside it: the
// version a release claims cannot be left behind by the commit that makes the
// release.
//
// What it compares, and why that pair:
//
//   spec.md      | **Version** | 0.1.1 |
//   CHANGELOG.md ## 0.1.1 — 2026-11-17
//
// CHANGELOG.md rather than `git tag`, for three reasons. VERSIONING.md §6 makes
// a dated CHANGELOG entry a condition of releasing, so the entry exists by the
// time the row matters. The check then needs no git and no network, so it gives
// the same answer in CI, in a shallow clone, and on a contributor's machine.
// And a tag can be pushed after the merge that should have carried the row,
// which is exactly the window this check exists to close.
//
// An `## Unreleased` heading is skipped: it names no release.
//
// THE SECOND JOB. Fixing the row left the same fact written twice. spec.md's
// *Status of this document* also said "released as **0.1.0**", in prose, and
// the check above reads only the row — so the prose went two releases stale
// with CI green over it. One fact in two places always drifts; the repository
// says so in CLAUDE.md about GOVERNANCE.md, and this was the same mistake
// inside one file.
//
// The fix was to delete the second copy rather than synchronise it. The prose
// now points at the row, and this check holds that: spec.md MUST NOT spell a
// release number anywhere but the **Version** row.
//
// A release number and a section number are spelled the same way — 0.1.1 and
// §1.2.4 are both three dot-separated runs of digits — so two occurrences are
// not read as a release claim: one written after `§`, and one on a heading
// line, which is where a section number appears without its `§`. Measured on
// spec.md before this rule was written, those two exclusions take sixty-odd
// matches down to exactly two: the **Version** row, and the sentence this was
// written for.
//
// A finding is a prompt to a human, not an oracle. Should the specification
// ever need to name some other project's version in prose — CommonMark 0.31.2,
// say — the right answer is to decide that deliberately and widen this check
// in the same commit, with the reason in the message.
//
// Licensed under Apache-2.0 (see LICENSE, `tools/**`).

import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// `| **Version** | 0.1.1 |`, with any amount of surrounding whitespace.
const VERSION_ROW = /^\|\s*\*\*Version\*\*\s*\|\s*([^|]*?)\s*\|\s*$/m

// `## 0.1.1 — 2026-11-17`. The separator is an em dash in this file and the
// date is not read here; check-last-updated.mjs owns dates.
const RELEASE_HEADING = /^## (\d+\.\d+\.\d+)\b/m

/**
 * The version spec.md claims, or null when the row is missing or empty.
 */
export function versionRow(specSource) {
  const m = VERSION_ROW.exec(specSource)
  if (!m) return null
  return m[1].length ? m[1] : null
}

/**
 * The newest released version CHANGELOG.md records, or null when it records
 * none. Newest means first in the file, which is the order the file is written
 * in; an `## Unreleased` heading above it is not a release and is skipped
 * because it does not match RELEASE_HEADING.
 */
export function newestRelease(changelogSource) {
  const m = RELEASE_HEADING.exec(changelogSource)
  return m ? m[1] : null
}

/**
 * Every place spec.md spells a release number outside the **Version** row, as
 * `{ line, version, text }`. Empty means the row is the only one.
 *
 * Two exclusions, for the reason in the header: an occurrence written after
 * `§` is a section reference, and a heading line is where a section number is
 * written without its `§`.
 */
export function versionsInProse(specSource) {
  const found = []
  const triple = /(.?)(\d+\.\d+\.\d+)/g
  specSource.split(/\r?\n/).forEach((line, i) => {
    if (/^#{1,6} /.test(line)) return
    if (VERSION_ROW.test(line)) return
    for (const m of line.matchAll(triple)) {
      if (m[1] === '\u00a7') continue
      found.push({ line: i + 1, version: m[2], text: line.trim() })
    }
  })
  return found
}

/**
 * `{ ok, row, released, prose, reason }`. `ok` is true only when the row and
 * the newest release agree and no prose names a release. `reason` is a
 * sentence naming what to do, or null.
 */
export function verdict(specSource, changelogSource) {
  const row = versionRow(specSource)
  const released = newestRelease(changelogSource)
  const prose = versionsInProse(specSource)
  const base = { row, released, prose }

  if (row === null)
    return { ...base, ok: false, reason: 'spec.md has no **Version** row, or its cell is empty.' }

  // The row is read first: it is the defect this check was written for, and a
  // release ships it. A second copy in prose is read next — it cannot be the
  // reason the row is wrong, and reporting it over the row would bury the one
  // that leaves the release mislabelled.
  if (released !== null && row !== released)
    return {
      ...base,
      ok: false,
      reason:
        `spec.md says **Version** ${row} and CHANGELOG.md's newest release is ` +
        `${released}. Whichever is wrong, both must name the same release.`,
    }

  if (prose.length)
    return {
      ...base,
      ok: false,
      reason:
        `spec.md names a release outside the **Version** row, at ` +
        prose.map((p) => `line ${p.line} (${p.version})`).join(', ') +
        `. The row is the one place that names it.`,
    }

  // released === null: nothing released yet, so the row is unconstrained.
  return { ...base, ok: true, reason: null }
}

function main() {
  const v = verdict(
    readFileSync(join(ROOT, 'spec.md'), 'utf8'),
    readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8'),
  )
  if (v.ok) {
    console.log(
      v.released === null
        ? `spec.md says **Version** ${v.row}; CHANGELOG.md records no release yet`
        : `spec.md's **Version** row and CHANGELOG.md agree on ${v.released}`,
    )
    console.log('and the row is the only place spec.md names a release')
    return 0
  }
  console.error(v.reason)
  console.error('')
  if (v.prose.length && v.row === v.released) {
    console.error('Delete the number rather than correcting it. One fact in two places')
    console.error('drifts, and the prose copy drifted two releases with CI green over')
    console.error('it; point the sentence at the row instead. If this occurrence is')
    console.error('deliberate and not a release claim, widen the check in the same')
    console.error('commit, with the reason in the message.')
    return 1
  }
  console.error('A release attaches spec.md to the GitHub release (VERSIONING.md')
  console.error('§6), so a stale row ships to everyone who downloads it. The row is')
  console.error('part of the release, not a detail after it: move it in the commit')
  console.error('that dates the CHANGELOG entry, together with **Last updated**.')
  return 1
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('check-version-row.mjs'))
  process.exit(main())
