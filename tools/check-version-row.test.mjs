// Tests for tools/check-version-row.mjs.
//
//   node --test tools/*.test.mjs
//
// Uses only the Node test runner, so the repository stays dependency-free.
//
// The case worth pinning hardest is the one that happened: a CHANGELOG entry
// dated for a new release while spec.md's row still names the previous one.
// The second one that happened is a prose copy of that same fact, which the
// first version of this check could not see and which went two releases stale
// under a green CI. Both are pinned below, and so is the precedence between
// them — a mislabelled release matters more than a second copy of the label.
//
// After that, the cases worth pinning are the ones the check must NOT fire on,
// because a check that cries wolf on an ordinary pull request is ignored within
// a week — a repository with nothing released yet, an `## Unreleased` heading
// sitting above the newest release, and, for the prose rule, the shape that
// makes it hard at all: a section number is spelled exactly like a release
// number. `§1.2.4`, and a heading's leading `1.2.4`, are both excluded and
// both tested, because a check that fired on either would fire sixty-odd times
// on spec.md and be deleted the same day.
//
// Licensed under Apache-2.0 (see LICENSE, `tools/**`).

import test from 'node:test'
import assert from 'node:assert/strict'

import { versionRow, newestRelease, verdict, versionsInProse } from './check-version-row.mjs'

const spec = (version) =>
  [
    '# Mindmap Markdown',
    '',
    '| | |',
    '|---|---|',
    `| **Version** | ${version} |`,
    '| **Status** | Draft |',
    '| **Last updated** | 2026-11-18 |',
    '| **Licence** | CC-BY-4.0 |',
    '',
    '## 1. Scope',
    '',
  ].join('\n')

const changelog = (...headings) =>
  ['# Changelog', '', 'What changed.', '', '---', '', ...headings.flatMap((h) => [h, '', 'Text.', '']), ].join('\n')

test('the row and the newest release agree', () => {
  const v = verdict(spec('0.1.1'), changelog('## 0.1.1 — 2026-11-17', '## 0.1.0 — 2026-11-14'))
  assert.equal(v.ok, true)
  assert.equal(v.released, '0.1.1')
  assert.equal(v.reason, null)
})

test('the defect this check exists for: the release moved and the row did not', () => {
  const v = verdict(spec('0.1.0'), changelog('## 0.1.1 — 2026-11-17', '## 0.1.0 — 2026-11-14'))
  assert.equal(v.ok, false)
  // The message must name both numbers: the reader has to know which to change,
  // and the answer is not always the row.
  assert.match(v.reason, /0\.1\.0/)
  assert.match(v.reason, /0\.1\.1/)
})

test('an Unreleased heading is not a release, so it does not become the target', () => {
  const v = verdict(spec('0.1.1'), changelog('## Unreleased', '## 0.1.1 — 2026-11-17'))
  assert.equal(v.ok, true)
  assert.equal(v.released, '0.1.1')
})

test('nothing released yet leaves the row unconstrained', () => {
  const v = verdict(spec('unversioned draft'), changelog('## Unreleased'))
  assert.equal(v.ok, true)
  assert.equal(v.released, null)
})

test('a missing Version row is a finding, not a pass', () => {
  const noRow = spec('0.1.1').replace(/\| \*\*Version\*\* \| 0\.1\.1 \|\n/, '')
  assert.equal(versionRow(noRow), null)
  assert.equal(verdict(noRow, changelog('## 0.1.1 — 2026-11-17')).ok, false)
})

test('an empty Version cell is a finding too', () => {
  assert.equal(versionRow(spec('')), null)
  assert.equal(verdict(spec(''), changelog('## 0.1.1 — 2026-11-17')).ok, false)
})

test('the row is read with surrounding whitespace, as a table may be aligned', () => {
  assert.equal(versionRow('| **Version**   |   0.2.0   |'), '0.2.0')
})

test('newestRelease takes the first release heading, which is the newest', () => {
  const c = changelog('## 0.2.0 — 2026-12-01', '## 0.1.1 — 2026-11-17', '## 0.1.0 — 2026-11-14')
  assert.equal(newestRelease(c), '0.2.0')
})

test('a version inside prose is not mistaken for a release heading', () => {
  const c = changelog('## Unreleased') + '\nBelow 1.0 the number identifies a state, so 0.1.0 means one.\n'
  assert.equal(newestRelease(c), null)
})

test('spec.md and CHANGELOG.md in this repository agree', async () => {
  const { readFileSync } = await import('node:fs')
  const { join, dirname, resolve } = await import('node:path')
  const { fileURLToPath } = await import('node:url')
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const v = verdict(
    readFileSync(join(root, 'spec.md'), 'utf8'),
    readFileSync(join(root, 'CHANGELOG.md'), 'utf8'),
  )
  assert.equal(v.ok, true, v.reason ?? '')
})

// ── The second job: one release number, and it is in the row ────────

test('prose naming a release is a finding — the defect that happened', () => {
  const broken = spec('0.1.1') + '\nThis is a working draft, released as **0.1.0**.\n'
  const found = versionsInProse(broken)
  assert.equal(found.length, 1)
  assert.equal(found[0].version, '0.1.0')
  const v = verdict(broken, changelog('## 0.1.1 — 2026-11-17'))
  assert.equal(v.ok, false)
  assert.match(v.reason, /outside the \*\*Version\*\* row/)
  assert.match(v.reason, /0\.1\.0/)
})

test('the Version row itself is not a finding', () => {
  assert.deepEqual(versionsInProse(spec('0.1.1')), [])
})

test('a section reference is not a release — §1.2.4', () => {
  assert.deepEqual(versionsInProse('A rule in §1.2.4 and another in §2.5.1 apply.'), [])
})

test('a heading is where a section number loses its §', () => {
  assert.deepEqual(versionsInProse('#### 1.2.4 Conforming implementations'), [])
  assert.deepEqual(versionsInProse('###### 2.5.1 Why these rules take the form they do'), [])
})

test('a section reference does not shield a release beside it', () => {
  const found = versionsInProse('See §1.2.4; this file is 0.1.0 all the same.')
  assert.equal(found.length, 1)
  assert.equal(found[0].version, '0.1.0')
})

test('two prose copies are both named, with their line numbers', () => {
  const src = spec('0.2.0') + '\nreleased as 0.1.0 here\nand 0.1.1 one line down\n'
  const found = versionsInProse(src)
  assert.deepEqual(found.map((f) => f.version), ['0.1.0', '0.1.1'])
  assert.equal(found[1].line - found[0].line, 1)
})

test('a mislabelled release is reported before a second copy of the label', () => {
  // Both wrong at once. The row is what ships attached to the release, so the
  // row is the sentence the reader gets.
  const src = spec('0.1.0') + '\nreleased as **0.1.0**\n'
  const v = verdict(src, changelog('## 0.2.0 — 2026-12-01'))
  assert.equal(v.ok, false)
  assert.match(v.reason, /both must name the same release/)
  assert.equal(v.prose.length, 1, 'the prose finding is still carried on the verdict')
})

test('a CRLF file is read the same way', () => {
  const src = (spec('0.1.1') + '\nreleased as 0.1.0\n').replace(/\n/g, '\r\n')
  assert.equal(versionsInProse(src).length, 1)
})

test("this repository's spec.md names a release only in the row", async () => {
  const { readFileSync } = await import('node:fs')
  const { join, dirname, resolve } = await import('node:path')
  const { fileURLToPath } = await import('node:url')
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const src = readFileSync(join(root, 'spec.md'), 'utf8')

  // Non-vacuous: spec.md is full of x.y.z spellings and the whole point is
  // that this reads past them. A pass with nothing to read past proves
  // nothing, which is the failure mode of a check written against a clean
  // file.
  const triples = src.match(/\d+\.\d+\.\d+/g) ?? []
  assert.ok(triples.length > 40, `only ${triples.length} x.y.z spellings in spec.md`)

  assert.deepEqual(
    versionsInProse(src),
    [],
    'spec.md names a release somewhere other than its **Version** row',
  )
})
