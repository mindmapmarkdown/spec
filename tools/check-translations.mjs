#!/usr/bin/env node
//
// Keeps a translated document and its original pointing at each other.
//
//   node tools/check-translations.mjs    check; non-zero on a finding
//
// Every file under `docs/ko/` and `rfcs/ko/` is a translation of the file of
// the same name one directory up. The two are expected to link to each other:
// the original carries a **Translations** line naming the translation, and the
// translation opens by naming the original and saying the original wins.
//
// One of those two directions broke three times in a row. RFC 0110, RFC 0114
// and RFC 0117 were each written with a Korean translation, each translation
// opened with its link back to the English original — and none of the three
// English files ever gained the **Translations** line that every RFC up to
// 0093 carries. The gap survived six pull requests.
//
// That it was always the same direction is the reason this check exists rather
// than a note to be careful. A missing back-link is found immediately, because
// the person who notices is the one reading the translation and wanting the
// original. A missing forward link is found by nobody: the English reader is
// not looking for a translation they have no reason to believe exists, and the
// Korean reader never opens the English file to see what it fails to say. The
// direction that breaks is the one with no reader positioned to notice, so it
// will keep breaking until something that is not a reader looks at it.
//
// Four checks already run on every pull request and none of them looked here,
// which is the whole of why three went by. This is the fifth, and it is
// deliberately shallow: it asks whether the link is present, not whether the
// translation is current. Nothing in this repository can decide the second
// question, and a check that pretends to would be worse than none.
//
// Licensed under Apache-2.0 (see LICENSE, `tools/**`).

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// The directories that may hold a `ko/` mirror. Listed rather than discovered
// so that a stray `ko/` somewhere else does not quietly become a requirement.
export const TRANSLATED_DIRS = ['docs', 'rfcs']

/**
 * True when `source` contains a Markdown inline link whose target is exactly
 * `href`.
 *
 * The comparison is literal. A link target is not a path to be normalised
 * here: `ko/x.md` and `./ko/x.md` both resolve on github.com, but only one of
 * them is the form every file in this repository already uses, and accepting
 * both would let the two forms drift apart with nothing to say which is meant.
 * check-links.mjs owns whether a target resolves; this owns whether the
 * expected one is present.
 */
export function linksTo(source, href) {
  return source.includes(`](${href})`)
}

/**
 * Findings for one list of pairs, each `{ english, korean, englishSource,
 * koreanSource }` where a source of `null` means the file does not exist.
 *
 * Returns `{ path, reason }` objects, one per broken direction, in the order
 * the pairs were given. An empty array is a pass.
 */
export function audit(pairs) {
  const findings = []
  for (const pair of pairs) {
    const name = basename(pair.korean)
    if (pair.englishSource === null) {
      findings.push({
        path: pair.korean,
        reason: `is a translation of ${pair.english}, which does not exist.`,
      })
      continue
    }
    if (!linksTo(pair.englishSource, `ko/${name}`))
      findings.push({
        path: pair.english,
        reason: `has a translation at ${pair.korean} and does not link to it.`,
      })
    if (!linksTo(pair.koreanSource, `../${name}`))
      findings.push({
        path: pair.korean,
        reason: `does not link back to its original, ${pair.english}.`,
      })
  }
  return findings
}

/**
 * Every translated file in the repository, as pairs ready for `audit`.
 * Sorted, so a run reports the same findings in the same order twice.
 */
export function collect(root = ROOT, dirs = TRANSLATED_DIRS) {
  const pairs = []
  for (const dir of dirs) {
    const ko = join(root, dir, 'ko')
    if (!existsSync(ko)) continue
    for (const name of readdirSync(ko).sort()) {
      if (!name.endsWith('.md')) continue
      const english = join(root, dir, name)
      pairs.push({
        english: `${dir}/${name}`,
        korean: `${dir}/ko/${name}`,
        englishSource: existsSync(english) ? readFileSync(english, 'utf8') : null,
        koreanSource: readFileSync(join(ko, name), 'utf8'),
      })
    }
  }
  return pairs
}

function main() {
  const pairs = collect()
  const findings = audit(pairs)
  if (findings.length === 0) {
    console.log(`${pairs.length} translated documents link to their originals, and back`)
    return 0
  }
  for (const f of findings) console.error(`${f.path} ${f.reason}`)
  console.error('')
  console.error('A document that does not name its translation hides it from the only')
  console.error('reader who would want it. The line every other original carries, just')
  console.error('below the title and above the table:')
  console.error('')
  console.error('  **Translations** — [한국어](ko/NAME.md). This English text is the')
  console.error('  authoritative one; a translation is a reading aid and carries no')
  console.error('  normative force, and the decision recorded below is made against')
  console.error('  this file.')
  console.error('')
  console.error('Outside an RFC the last clause does not apply: drop it and keep the')
  console.error('sentence that says the English text is the authoritative one.')
  return 1
}

if (
  import.meta.url === `file://${process.argv[1]}` ||
  process.argv[1]?.endsWith('check-translations.mjs')
)
  process.exit(main())
