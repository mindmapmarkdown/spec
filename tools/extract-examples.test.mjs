// Tests for tools/extract-examples.mjs.
//
//   node --test tools/
//
// Uses only the Node test runner, so the repository stays dependency-free.
//
// These matter more than they look. spec.md contains no examples yet — Chapter 1
// states no rules to demonstrate — so the extractor is entirely unexercised by
// the real source. Fixtures are the only thing standing between "it produced an
// empty file" and "it works". The first real example must land on machinery that
// has already been proven, not on machinery whose first test is that example.
//
// Licensed under Apache-2.0 (see LICENSE, `tools/**`).

import test from 'node:test'
import assert from 'node:assert/strict'

import { extract, serialise } from './extract-examples.mjs'

const spec = (...lines) => lines.join('\n')

// extract() returns both arrays. Most of these tests are about the bare kind,
// so they go through this; the rejection kinds have their own helper.
const examplesOf = (text) => extract(text).examples
const rejectionsOf = (text) => extract(text).rejections

test('extracts an example and records where it came from', () => {
  const [example, ...rest] = examplesOf(
    spec(
      '## 2. Canonical hierarchy',
      '',
      '### 2.1 Sections',
      '',
      '```example',
      '# A',
      '.',
      '{"children":[{"kind":"section","label":"A"}]}',
      '```',
      ''
    )
  )

  assert.equal(rest.length, 0)
  assert.equal(example.example, 1)
  assert.equal(example.section, '2.1')
  assert.equal(example.heading, 'Sections')
  assert.equal(example.start_line, 5)
  assert.equal(example.end_line, 9)
  assert.equal(example.markdown, '# A\n')
  assert.deepEqual(example.tree, {
    children: [{ kind: 'section', label: 'A' }],
  })
})

test('numbers examples across the whole document and tracks the section', () => {
  const examples = examplesOf(
    spec(
      '### 2.1 One',
      '```example',
      'a',
      '.',
      '{}',
      '```',
      '### 2.2 Two',
      '```example',
      'b',
      '.',
      '{}',
      '```'
    )
  )

  assert.deepEqual(
    examples.map((e) => [e.example, e.section]),
    [
      [1, '2.1'],
      [2, '2.2'],
    ]
  )
})

test('a longer fence lets an example contain a code fence', () => {
  const [example] = examplesOf(
    spec(
      '````example',
      '# A',
      '',
      '```',
      'code',
      '```',
      '.',
      '{}',
      '````'
    )
  )

  assert.equal(example.markdown, '# A\n\n```\ncode\n```\n')
})

test('only the first separator splits; later ones are content', () => {
  const [example] = examplesOf(
    spec('```example', 'a', '.', '{"note":"."}', '```')
  )

  assert.equal(example.markdown, 'a\n')
  assert.deepEqual(example.tree, { note: '.' })
})

test('a right arrow stands for a tab in the Markdown input', () => {
  const [example] = examplesOf(
    spec('```example', '-\ta', '.', '{}', '```').replace('\t', '→')
  )

  assert.equal(example.markdown, '-\ta\n')
})

test('an open box stands for a space in the Markdown input', () => {
  const [example] = examplesOf(
    spec('```example', 'a␣␣', 'b', '.', '{}', '```')
  )

  // L-9 turns on a hard break spelled as trailing spaces; written literally
  // here they would not survive an editor that trims them
  assert.equal(example.markdown, 'a  \nb\n')
})

test('an open box in the expected tree is left alone, like a right arrow', () => {
  const [example] = examplesOf(
    spec('```example', 'a', '.', '{"box":"␣"}', '```')
  )

  assert.deepEqual(example.tree, { box: '␣' })
})

test('the expected tree is JSON, so a tab there is written \\t and left alone', () => {
  const [example] = examplesOf(
    spec('```example', 'a', '.', '{"label":"x\\ty","arrow":"→"}', '```')
  )

  assert.deepEqual(example.tree, { label: 'x\ty', arrow: '→' })
})

test('a fence that is not an example is skipped whole', () => {
  const examples = examplesOf(
    spec(
      '````markdown',
      '```example',
      'this documents the format, it is not an example',
      '.',
      '{}',
      '```',
      '````',
      '```example',
      'real',
      '.',
      '{}',
      '```'
    )
  )

  assert.equal(examples.length, 1)
  assert.equal(examples[0].markdown, 'real\n')
})

test('headings inside a skipped fence do not change the section', () => {
  const [example] = examplesOf(
    spec(
      '### 2.1 Real',
      '```markdown',
      '### 9.9 Not a heading',
      '```',
      '```example',
      'a',
      '.',
      '{}',
      '```'
    )
  )

  assert.equal(example.section, '2.1')
})

test('an unnumbered heading clears the section', () => {
  const [example] = examplesOf(
    spec('### 2.1 Numbered', '## Status', '```example', 'a', '.', '{}', '```')
  )

  assert.equal(example.section, null)
  assert.equal(example.heading, 'Status')
})

test('an empty input side is preserved as empty, not as a newline', () => {
  const [example] = examplesOf(spec('```example', '.', '{}', '```'))

  assert.equal(example.markdown, '')
})

test('a missing separator is an error naming the line', () => {
  assert.throws(
    () => extract(spec('', '```example', 'a', '```')),
    /spec\.md:2: .*no `\.` separator/
  )
})

test('an unclosed example is an error', () => {
  assert.throws(
    () => extract(spec('```example', 'a', '.', '{}')),
    /spec\.md:1: .*never closed/
  )
})

test('an expected tree that is not JSON is an error', () => {
  assert.throws(
    () => extract(spec('```example', 'a', '.', '{oops}', '```')),
    /spec\.md:1: .*not valid JSON/
  )
})

test('an unrecognised example flavour is refused rather than ignored', () => {
  assert.throws(
    () => extract(spec('```example projection', 'a', '.', '{}', '```')),
    /spec\.md:1: unrecognised example flavour/
  )
})

test('a source with no examples yields none', () => {
  assert.deepEqual(examplesOf('# Just prose\n\nNothing to extract.\n'), [])
})

test('serialisation is stable, indented, and newline-terminated', () => {
  const once = serialise(extract(spec('```example', 'a', '.', '{}', '```')))
  const twice = serialise(extract(spec('```example', 'a', '.', '{}', '```')))

  assert.equal(once, twice)
  assert.match(once, /\n$/)
  assert.equal(JSON.parse(once).source, 'spec.md')
  assert.match(JSON.parse(once)._comment, /DO NOT EDIT/)
})

// ---------------------------------------------------------------------------
// The two rejection kinds (RFC 0114). Their expected side is rule labels, not
// a tree, and they say the thing the bare kind cannot: that the input has no
// tree. Same reason as the note at the top of this file — the first real case
// must land on machinery that has already been proven.
// ---------------------------------------------------------------------------

test('a non-conforming case carries the document and the rules', () => {
  const [c, ...rest] = rejectionsOf(
    spec(
      '### 2.4 Well-formed trees',
      '',
      '````example non-conforming',
      '- a',
      '',
      '  # h',
      '.',
      'S-1',
      '````',
      ''
    )
  )

  assert.equal(rest.length, 0)
  assert.equal(c.rejection, 1)
  assert.equal(c.section, '2.4')
  assert.equal(c.heading, 'Well-formed trees')
  assert.equal(c.start_line, 3)
  assert.equal(c.end_line, 9)
  assert.equal(c.kind, 'document')
  assert.equal(c.markdown, '- a\n\n  # h\n')
  assert.deepEqual(c.rules, ['S-1'])
  assert.equal('tree' in c, false)
})

test('a not-well-formed case carries the tree and the rules', () => {
  const [c] = rejectionsOf(
    spec(
      '```example not-well-formed',
      '{"content":[],"children":[',
      '  {"kind":"section","label":"a\\nb","content":[],"children":[]}]}',
      '.',
      'S-8',
      'S-7',
      '```'
    )
  )

  assert.equal(c.kind, 'tree')
  assert.deepEqual(c.tree, {
    content: [],
    children: [
      { kind: 'section', label: 'a\nb', content: [], children: [] },
    ],
  })
  assert.deepEqual(c.rules, ['S-8', 'S-7'])
  assert.equal('markdown' in c, false)
})

test('the two counters are independent, so a case renumbers nothing', () => {
  const { examples, rejections } = extract(
    spec(
      '```example',
      '# A',
      '.',
      '{}',
      '```',
      '',
      '```example not-well-formed',
      '{}',
      '.',
      'S-1',
      '```',
      '',
      '```example',
      '# B',
      '.',
      '{}',
      '```',
      '',
      '```example non-conforming',
      '- a',
      '.',
      'S-1',
      '```'
    )
  )

  assert.deepEqual(
    examples.map((e) => [e.example, e.markdown]),
    [
      [1, '# A\n'],
      [2, '# B\n'],
    ]
  )
  assert.deepEqual(
    rejections.map((r) => [r.rejection, r.kind]),
    [
      [1, 'tree'],
      [2, 'document'],
    ]
  )
})

test('the arrow and open box conventions reach a non-conforming document', () => {
  const [c] = rejectionsOf(
    spec('```example non-conforming', 'a␣␣', 'b', '===', '.', 'S-8', '```')
  )
  assert.equal(c.markdown, 'a  \nb\n===\n')
})

test('a rejection case that names no rule is an error', () => {
  assert.throws(
    () => extract(spec('```example non-conforming', '- a', '.', '```')),
    /spec\.md:1: rejection example names no rule/
  )
})

test('a label that is not a rule is an error naming it', () => {
  assert.throws(
    () =>
      extract(spec('```example non-conforming', '- a', '.', 'S1', '```')),
    /spec\.md:1: `S1` is not a rule label/
  )
})

test('a rejection case may cite a rule of any family spec.md defines', () => {
  for (const rule of ['L-15', 'S-3', 'P-1', 'E-7', 'X-4']) {
    const { rejections } = extract(
      spec('```example non-conforming', '- a', '.', rule, '```')
    )
    assert.deepEqual(rejections[0].rules, [rule])
  }
})

test('a not-well-formed case whose tree is not JSON is an error', () => {
  assert.throws(
    () =>
      extract(spec('```example not-well-formed', '{oops}', '.', 'S-1', '```')),
    /spec\.md:1: the tree to be rejected is not valid JSON/
  )
})

test('a non-conforming case with no document is an error', () => {
  assert.throws(
    () => extract(spec('```example non-conforming', '.', 'S-1', '```')),
    /spec\.md:1: rejection example has no document/
  )
})

test('a rejection case with no separator says what the separator divides', () => {
  assert.throws(
    () => extract(spec('```example not-well-formed', '{}', '```')),
    /spec\.md:1: .*rules it is written for/
  )
})

test('an unrecognised flavour names the three info strings that are defined', () => {
  assert.throws(
    () => extract(spec('```example projection', 'a', '.', '{}', '```')),
    /`example non-conforming` and `example not-well-formed`/
  )
})

test('rejections are in the serialised suite, and present when empty', () => {
  const none = JSON.parse(
    serialise(extract(spec('```example', 'a', '.', '{}', '```')))
  )
  assert.deepEqual(none.rejections, [])

  const some = JSON.parse(
    serialise(
      extract(spec('```example not-well-formed', '{}', '.', 'S-1', '```'))
    )
  )
  assert.deepEqual(some.examples, [])
  assert.equal(some.rejections.length, 1)
})
