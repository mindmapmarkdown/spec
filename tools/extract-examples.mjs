#!/usr/bin/env node
//
// Extracts the normative examples embedded in spec.md into a machine-readable
// conformance suite at examples/examples.json.
//
//   node tools/extract-examples.mjs           rewrite examples/examples.json
//   node tools/extract-examples.mjs --check    verify it is up to date, write nothing
//
// The specification and its test suite are the same source. Examples are
// written inline in spec.md, next to the rule they demonstrate, and the JSON is
// generated from them — never the other way round. That is the arrangement that
// stops a specification and its tests from drifting apart, and it is the reason
// CommonMark's suite could be trusted; this script is deliberately modelled on
// theirs. See CONTRIBUTING.md §6.
//
// An example is a fenced block whose info string is `example`:
//
//     ```example
//     <Markdown input>
//     .
//     <expected tree, as JSON>
//     ```
//
// There are two further kinds, added by RFC 0114, whose expected side is not a
// tree but the rule labels the case is written for, one per line. They say that
// the input has no tree, which the bare kind has no way to say:
//
//     ```example non-conforming          input: a Markdown document
//     <Markdown input>                   lifting it must not yield a tree
//     .
//     S-1
//     ```
//
//     ```example not-well-formed         input: a tree, encoded as E-1..E-9 say
//     <tree, as JSON>                    it must be rejected, and not projected
//     .
//     S-1
//     ```
//
// These extract to a separate top-level `rejections` array with a counter of
// its own, rather than into `examples`. Both are deliberate: a consumer reading
// `markdown` and `tree` off every entry of `examples` would throw on a case that
// has neither, and a shared counter would renumber every later test each time a
// case was inserted above it. §1.4.1 makes that compatibility a requirement.
//
// The labels are a record of what the reference implementation reported, not a
// requirement on an implementation: a case is satisfied by refusing the input,
// whatever rule is named. RFC 0114's eleventh case is the reason — a correct
// refusal reached through the wrong rule.
//
// The fence may use any number of backticks from three upwards, so that an
// example containing a code fence can be wrapped in a longer one. The first
// line consisting of exactly `.` separates input from expected output; a later
// one is ordinary content.
//
// In the Markdown input, two characters stand for whitespace that is
// significant to the parser but invisible on the page, and therefore easily
// destroyed by an editor that trims trailing space or retabs a file:
//
//     →   U+2192 RIGHTWARDS ARROW   a tab
//     ␣   U+2423 OPEN BOX           a space
//
// CommonMark adopted the first for the same reason. The second is needed
// because L-9 turns on a hard line break spelled as trailing spaces, which
// cannot be written literally here and be relied on to survive an editor.
//
// Both are authoring conventions for spec.md rather than part of the suite:
// the generated JSON carries the real characters. The expected tree needs no
// such convention and gets none — it is JSON, where a tab is written `\t`
// and a literal one would not parse.
//
// Licensed under Apache-2.0 (see LICENSE, `tools/**`).

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCE = join(ROOT, 'spec.md')
const TARGET = join(ROOT, 'examples', 'examples.json')

const NOTICE =
  'GENERATED FILE — DO NOT EDIT. Extracted from spec.md by ' +
  'tools/extract-examples.mjs. Edit the example in spec.md and regenerate; ' +
  'a hand-edit here changes the conformance suite without changing the ' +
  'specification, and the two silently disagree. See CONTRIBUTING.md §6.'

const FENCE_OPEN = /^(`{3,})[ \t]*(\S.*?)?[ \t]*$/
const HEADING = /^#{1,6}[ \t]+(?:([\d]+(?:\.[\d]+)*)\.?[ \t]+)?(.*?)[ \t]*$/
const TAB = /→/g
const SPACE = /␣/g

// The two rejection kinds, and what their input side is. `document` carries
// Markdown, `tree` carries a tree encoded as E-1 to E-9 say.
const REJECTION_KINDS = {
  'non-conforming': 'document',
  'not-well-formed': 'tree',
}
// Every rule family spec.md defines. Chapter 2 has four and Chapter 3 adds
// X (§2 preamble); the pattern held only Chapter 2's until it was noticed that
// a rejection case could not cite an X rule. Nothing had needed to — X-4 defers
// a non-well-formed subtree to S-3, so the eleven cases RFC 0114 added all name
// an S rule — which is why a gap that has been here since Chapter 3 landed on
// 2026-12-03 was invisible until it was looked for.
const RULE = /^[LSPEX]-\d+$/

class ExtractionError extends Error {
  constructor(line, message) {
    super(`spec.md:${line}: ${message}`)
    this.name = 'ExtractionError'
  }
}

/**
 * Pull every `example` block out of a specification source.
 *
 * @param {string} text  contents of spec.md
 * @returns {{examples: Array<object>, rejections: Array<object>}} each in
 *   document order, with counters of their own
 */
export function extract(text) {
  const lines = text.split(/\r?\n/)
  const examples = []
  const rejections = []

  let section = null
  let heading = null
  let number = 0
  let rejectionNumber = 0

  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    const fence = FENCE_OPEN.exec(line)

    if (!fence) {
      const h = HEADING.exec(line)
      if (h) {
        section = h[1] ?? null
        heading = h[2] || null
      }
      i += 1
      continue
    }

    const [, backticks, info = ''] = fence
    const startLine = i + 1
    const closer = new RegExp(`^\`{${backticks.length},}[ \\t]*$`)

    const words = info.split(/[ \t]+/)
    const flavour = words[0] === 'example' ? words.slice(1).join(' ') : null

    // A fence that is not an example is skipped whole, so that a block
    // demonstrating this format cannot be mistaken for an example itself.
    if (flavour === null) {
      i += 1
      while (i < lines.length && !closer.test(lines[i])) i += 1
      i += 1
      continue
    }

    if (flavour !== '' && !(flavour in REJECTION_KINDS)) {
      throw new ExtractionError(
        startLine,
        `unrecognised example flavour \`${info}\`. The defined info strings ` +
          `are \`example\`, \`example non-conforming\` and ` +
          `\`example not-well-formed\`; if the specification needs another ` +
          `kind of example, the format has to be specified before it can be ` +
          `extracted.`
      )
    }

    const input = []
    const expected = []
    let seenSeparator = false
    let closed = false

    i += 1
    while (i < lines.length) {
      if (closer.test(lines[i])) {
        closed = true
        break
      }
      if (!seenSeparator && lines[i] === '.') {
        seenSeparator = true
      } else {
        ;(seenSeparator ? expected : input).push(lines[i])
      }
      i += 1
    }

    if (!closed) {
      throw new ExtractionError(startLine, 'example block is never closed')
    }
    if (!seenSeparator) {
      throw new ExtractionError(
        startLine,
        flavour === ''
          ? 'example block has no `.` separator between input and expected tree'
          : 'example block has no `.` separator between the input and the ' +
            'rules it is written for'
      )
    }

    const endLine = i + 1
    const asMarkdown = () =>
      input.length
        ? input.join('\n').replace(TAB, '\t').replace(SPACE, ' ') + '\n'
        : ''

    if (flavour === '') {
      let tree
      try {
        tree = JSON.parse(expected.join('\n'))
      } catch (cause) {
        throw new ExtractionError(
          startLine,
          `expected tree is not valid JSON — ${cause.message}`
        )
      }

      number += 1
      examples.push({
        example: number,
        section,
        heading,
        start_line: startLine,
        end_line: endLine,
        markdown: asMarkdown(),
        tree,
      })

      i += 1
      continue
    }

    // A rejection case. Its expected side is rule labels, not a tree, and the
    // input side is whichever of the two the kind says.
    const kind = REJECTION_KINDS[flavour]
    const rules = expected.map((l) => l.trim()).filter(Boolean)

    if (!rules.length) {
      throw new ExtractionError(
        startLine,
        'rejection example names no rule after the `.` separator'
      )
    }
    for (const rule of rules) {
      if (!RULE.test(rule)) {
        throw new ExtractionError(
          startLine,
          `\`${rule}\` is not a rule label. A rejection example lists one ` +
            `label per line after the separator, such as \`S-1\`.`
        )
      }
    }

    const entry = {
      rejection: (rejectionNumber += 1),
      section,
      heading,
      start_line: startLine,
      end_line: endLine,
      kind,
    }

    if (kind === 'document') {
      if (!input.length) {
        throw new ExtractionError(
          startLine,
          'rejection example has no document before the `.` separator'
        )
      }
      entry.markdown = asMarkdown()
    } else {
      try {
        entry.tree = JSON.parse(input.join('\n'))
      } catch (cause) {
        throw new ExtractionError(
          startLine,
          `the tree to be rejected is not valid JSON — ${cause.message}`
        )
      }
    }

    entry.rules = rules
    rejections.push(entry)

    i += 1
  }

  return { examples, rejections }
}

/**
 * Serialise the suite exactly as it is committed — stable and
 * newline-terminated. `rejections` is always present, empty or not, so that a
 * consumer never has to tell "no cases" from "an older suite".
 */
export function serialise({ examples, rejections }) {
  return (
    JSON.stringify(
      { _comment: NOTICE, source: 'spec.md', examples, rejections },
      null,
      2
    ) + '\n'
  )
}

function main(argv) {
  const check = argv.includes('--check')
  const unknown = argv.filter((a) => a !== '--check')
  if (unknown.length) {
    console.error(`unknown argument: ${unknown[0]}`)
    console.error('usage: node tools/extract-examples.mjs [--check]')
    return 2
  }

  let generated
  try {
    generated = serialise(extract(readFileSync(SOURCE, 'utf8')))
  } catch (error) {
    if (error instanceof ExtractionError) {
      console.error(error.message)
      return 1
    }
    throw error
  }

  const suite = JSON.parse(generated)
  const count =
    `${suite.examples.length} examples` +
    (suite.rejections.length
      ? `, ${suite.rejections.length} rejection cases`
      : '')

  if (!check) {
    mkdirSync(dirname(TARGET), { recursive: true })
    writeFileSync(TARGET, generated)
    console.log(`examples/examples.json ← spec.md (${count})`)
    return 0
  }

  let committed
  try {
    committed = readFileSync(TARGET, 'utf8')
  } catch {
    console.error('examples/examples.json is missing.')
    console.error('Run: node tools/extract-examples.mjs')
    return 1
  }

  if (committed !== generated) {
    console.error(
      'examples/examples.json does not match the examples in spec.md.'
    )
    console.error('')
    console.error(
      'The suite is generated, so this means one of two things: spec.md was'
    )
    console.error(
      'changed without regenerating, or examples.json was edited by hand.'
    )
    console.error('Either way the fix is the same — regenerate and commit both:')
    console.error('')
    console.error('    node tools/extract-examples.mjs')
    console.error('    git add spec.md examples/examples.json')
    console.error('')
    console.error('See CONTRIBUTING.md §6.')
    return 1
  }

  console.log(`examples/examples.json is up to date (${count})`)
  return 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main(process.argv.slice(2)))
}
