// Tests for tools/check-translations.mjs.
//
//   node --test tools/*.test.mjs
//
// Uses only the Node test runner, so the repository stays dependency-free.
//
// The case worth pinning hardest is the one that happened three times: the
// translation links back and the original never gained its forward link. The
// case worth pinning next is its mirror, which has never broken — precisely
// because it has never broken, nothing else is watching it, and the day it
// does break the symmetry is what makes the finding legible.
//
// After those, the cases that must NOT fire, because a check that cries wolf
// on an ordinary pull request is ignored within a week.
//
// Licensed under Apache-2.0 (see LICENSE, `tools/**`).

import test from 'node:test'
import assert from 'node:assert/strict'

import { audit, collect, linksTo } from './check-translations.mjs'

const NAME = '0110-subtree-exchange.md'

const english = (link = `ko/${NAME}`) =>
  [
    '# RFC 0110: Subtree exchange',
    '',
    `**Translations** — [한국어](${link}). This English text is the authoritative`,
    'one; a translation is a reading aid and carries no normative force.',
    '',
    '| | |',
    '|---|---|',
    '| **Status** | Draft |',
    '',
  ].join('\n')

const korean = (link = `../${NAME}`) =>
  [
    '# RFC 0110: 하위 트리 교환',
    '',
    `> **번역본이다.** 정본은 영문 [\`rfcs/${NAME}\`](${link})이며,`,
    '> 이 번역과 원문이 어긋나면 **원문이 이긴다**.',
    '',
  ].join('\n')

const pair = (englishSource, koreanSource) => [
  {
    english: `rfcs/${NAME}`,
    korean: `rfcs/ko/${NAME}`,
    englishSource,
    koreanSource,
  },
]

test('both directions present is a pass', () => {
  assert.deepEqual(audit(pair(english(), korean())), [])
})

test('the defect this check exists for: the translation links back, the original never links out', () => {
  const noLine = english().replace(/^\*\*Translations\*\*.*\n.*\n/m, '')
  const findings = audit(pair(noLine, korean()))
  assert.equal(findings.length, 1)
  // The finding must name the file that has to change, which is the original —
  // not the translation, which is the file that is correct.
  assert.equal(findings[0].path, `rfcs/${NAME}`)
  assert.match(findings[0].reason, /does not link to it/)
})

test('the mirror direction is guarded too, though it has never broken', () => {
  const findings = audit(pair(english(), korean().replace(`](../${NAME})`, '](somewhere-else.md)')))
  assert.equal(findings.length, 1)
  assert.equal(findings[0].path, `rfcs/ko/${NAME}`)
  assert.match(findings[0].reason, /does not link back/)
})

test('both directions broken reports both, so one run says everything that is wrong', () => {
  assert.equal(audit(pair('# RFC 0110\n', '# RFC 0110\n')).length, 2)
})

test('a translation whose original does not exist is one finding, not two', () => {
  // The missing-link complaints would be noise: there is no file to add a line
  // to, and the back-link in the translation points at nothing either.
  const findings = audit(pair(null, korean()))
  assert.equal(findings.length, 1)
  assert.equal(findings[0].path, `rfcs/ko/${NAME}`)
  assert.match(findings[0].reason, /does not exist/)
})

test('the link target is compared literally, so ./ko/ does not pass for ko/', () => {
  // Both resolve on github.com. Only one is the form this repository uses, and
  // accepting both would let the two drift with nothing to say which is meant.
  assert.equal(linksTo(english(`./ko/${NAME}`), `ko/${NAME}`), false)
})

test('a link to some other translation does not satisfy the requirement', () => {
  assert.equal(linksTo(english('ko/0093-informative-marking.md'), `ko/${NAME}`), false)
})

test('the closing parenthesis is part of the comparison, so a longer name does not match', () => {
  assert.equal(linksTo('see [x](ko/0110-subtree-exchange.md.bak)', `ko/${NAME}`), false)
})

test('the line is found wherever it sits, as docs and RFCs place it differently', () => {
  assert.equal(linksTo(`prose\n\nmore prose\n\n[한국어](ko/${NAME})\n`, `ko/${NAME}`), true)
})

test('every translated document in this repository links both ways', () => {
  const pairs = collect()
  // A pass with nothing collected would be vacuous, and would stay green if
  // the directory names this check walks were ever renamed.
  assert.ok(pairs.length > 10, `collected only ${pairs.length} pairs`)
  const findings = audit(pairs)
  assert.deepEqual(
    findings.map((f) => `${f.path} ${f.reason}`),
    [],
  )
})
