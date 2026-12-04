import {EditorState} from "@codemirror/state"
import {CompletionContext} from "@codemirror/autocomplete"
import {ensureSyntaxTree} from "@codemirror/language"
import {wrenLanguage} from "../src/wren.js"
import {localCompletionSource, memberCompletionSource, globalCompletionSource} from "../src/complete.js"
import assert from "assert"

// "<>" marks the cursor.
function stateAt(code) {
  let pos = code.indexOf("<>")
  let doc = code.slice(0, pos) + code.slice(pos + 2)
  let state = EditorState.create({doc, extensions: [wrenLanguage]})
  // EditorState.create only parses for a short time, so finish the parse.
  ensureSyntaxTree(state, doc.length, 5000)
  return {state: state.update({}).state, pos}
}

function labels(source, code, explicit = false) {
  let {state, pos} = stateAt(code)
  let result = source(new CompletionContext(state, pos, explicit))
  return result ? result.options.map(o => o.label) : null
}

const example = `import "./byte" for Byte as B

var Limit = 10

class Counter {
  construct new(start) {
    _count = start
  }
  count { _count }
  increment(by) {
    var next = _count + by
    <>
  }
  static zero() { Counter.new(0) }
}
`

describe("local completion", () => {
  it("offers parameters, locals, fields, methods, classes and module variables", () => {
    let found = labels(localCompletionSource, example, true)
    for (let name of ["by", "next", "_count", "count", "increment", "zero", "Counter", "Limit", "B"])
      assert.ok(found.includes(name), `expected ${name} in ${found}`)
  })

  it("leaves out the name before an import alias", () => {
    assert.ok(!labels(localCompletionSource, example, true).includes("Byte"))
  })

  it("leaves out names from other methods", () => {
    assert.ok(!labels(localCompletionSource, example, true).includes("start"))
  })

  it("offers block parameters and loop variables inside their body", () => {
    let found = labels(localCompletionSource, "var xs = [1].map {|item|\n  it<>\n}")
    assert.ok(found.includes("item"))
    found = labels(localCompletionSource, "for (index in 0..3) {\n  ind<>\n}")
    assert.ok(found.includes("index"))
  })

  it("leaves out block parameters outside the block", () => {
    let found = labels(localCompletionSource, "var xs = [1].map {|item| item }\nit<>")
    assert.ok(!found.includes("item"))
  })

  it("offers nothing in strings and comments", () => {
    assert.strictEqual(labels(localCompletionSource, 'var a = 1\nvar s = "a<>"'), null)
    assert.strictEqual(labels(localCompletionSource, "var a = 1\n// a<>"), null)
  })

  it("offers names inside string interpolation", () => {
    assert.ok(labels(localCompletionSource, 'var name = 1\nvar s = "%(na<>)"').includes("name"))
  })
})

describe("member completion", () => {
  it("offers static methods of core classes", () => {
    let found = labels(memberCompletionSource, "System.<>")
    assert.ok(found.includes("print"))
    assert.ok(labels(memberCompletionSource, "Fiber.ab<>").includes("abort"))
  })

  it("offers static methods and constructors of classes in the file", () => {
    let found = labels(memberCompletionSource, example.replace("<>", "Counter.<>"))
    assert.deepStrictEqual(found.sort(), ["new", "zero"])
  })

  it("offers instance methods after a value", () => {
    let found = labels(memberCompletionSource, "var xs = []\nxs.<>")
    for (let name of ["add", "map", "count", "trim", "toString"])
      assert.ok(found.includes(name), `expected ${name}`)
    assert.ok(labels(memberCompletionSource, example.replace("<>", "this.<>")).includes("increment"))
  })

  it("offers nothing after a range or in a string", () => {
    assert.strictEqual(labels(memberCompletionSource, "var r = 0..<>"), null)
    assert.strictEqual(labels(memberCompletionSource, 'var s = "a.<>"'), null)
  })
})

describe("global completion", () => {
  it("offers keywords, core classes and snippets", () => {
    let found = labels(globalCompletionSource, "wh<>")
    for (let name of ["while", "System", "Fn.new", "class"])
      assert.ok(found.includes(name), `expected ${name}`)
  })

  it("offers nothing after a dot or in a comment", () => {
    assert.strictEqual(labels(globalCompletionSource, "System.pr<>"), null)
    assert.strictEqual(labels(globalCompletionSource, "// wh<>"), null)
  })
})

describe("language", () => {
  it("is named wren", () => {
    assert.equal(wrenLanguage.name, "wren")
  })
})
