const assert = require('node:assert/strict')
const { test } = require('node:test')
const BoardService = require('../lib/services/BoardService').default
const { log } = require('../lib/services/LogService')

function buildSpacing(children, outputTransform) {
  const tokens = { config: { tokenFrames: ['spacing'], outputTransform } }
  const board = new BoardService(tokens)
  board.boardDocument = { children: [{ children: [{ name: '_tokens/spacing', children }] }] }
  board.buildTokens()
  return tokens.spacing
}

test('annotations do not interrupt token extraction', (t) => {
  const warn = t.mock.method(log, 'warn', () => {})
  const spacing = buildSpacing([
    { type: 'RECTANGLE', name: 'Small', absoluteBoundingBox: { width: 4 } },
    { type: 'TEXT', name: 'Notes' },
    { type: 'FRAME', name: 'Large', absoluteBoundingBox: { width: 16 } },
  ])

  assert.deepEqual(
    spacing.map((token) => token.value),
    [4, 16]
  )
  assert.equal(warn.mock.callCount(), 1)
  assert.match(warn.mock.calls[0].arguments[0], /TEXT/)
})

test('group output only warns once for an unsupported node', (t) => {
  const warn = t.mock.method(log, 'warn', () => {})
  assert.deepEqual(buildSpacing([{ type: 'VECTOR', name: 'Decoration' }], 'group'), [])
  assert.equal(warn.mock.callCount(), 1)
  assert.match(warn.mock.calls[0].arguments[0], /VECTOR/)
})
