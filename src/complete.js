import {syntaxTree} from "@codemirror/language"
import {completeFromList} from "@codemirror/autocomplete"
import {snippets} from "./snippets.js"
import {keywords, coreClasses, staticMembers, instanceMembers} from "./builtins.js"

const ScopeNodes = new Set([
  "Script", "Block", "BlockMaybeArgs", "MethodDeclaration", "ForStatement", "ClassBody"
])

export const dontComplete = [
  "String", "LineComment", "BlockComment", "VariableDefinition", "ClassMethodName"
]

const Identifier = /^[\w$\xa1-￿]*$/

// `foo.ba|` (the cursor is after a dot) is member completion's job.
function afterDot(context) {
  return context.matchBefore(/\.\w*$/) != null
}

function text(state, node) {
  return state.sliceDoc(node.from, node.to)
}

function children(node, name) {
  let found = []
  for (let child = node.firstChild; child; child = child.nextSibling)
    if (child.name == name) found.push(child)
  return found
}

// Instance method names in a class are in scope inside its body, because
// `count` there means `this.count`.
function methodName(state, method) {
  let name = children(method, "ClassMethodName")[0]
  let match = name && /^[A-Za-z_]\w*/.exec(text(state, name))
  return match ? match[0] : null
}

function classBodyNames(state, body, add) {
  for (let method of children(body, "MethodDeclaration")) {
    let name = methodName(state, method)
    if (name) add(name, "method")
  }
  // Fields (`_name`) and static fields (`__name`) are created by assigning
  // to them anywhere in the class.
  body.cursor().iterate(node => {
    if (node.name == "VariableName") {
      let name = text(state, node)
      if (name.startsWith("_")) add(name, "property")
    }
  })
}

function scopeNames(state, scope, add) {
  if (scope.name == "ClassBody") return classBodyNames(state, scope, add)
  let gather = node => {
    for (let child = node.firstChild; child; child = child.nextSibling) {
      if (child.name == "ImportName") {
        // In `import "x" for A as B`, only `B` is in scope.
        let defs = children(child, "VariableDefinition")
        let name = text(state, defs[defs.length - 1])
        add(name, /^[A-Z]/.test(name) ? "class" : "variable")
      } else if (child.name == "ClassDeclaration") {
        let name = children(child, "ClassName")[0]
        if (name) add(text(state, name), "class")
      } else if (child.name == "VariableDefinition") {
        add(text(state, child), "variable")
      } else if (!ScopeNodes.has(child.name)) {
        gather(child)
      }
    }
  }
  gather(scope)
}

/// Completes the names of variables, parameters, classes, methods and
/// fields that are in scope at the cursor.
export function localCompletionSource(context) {
  let inner = syntaxTree(context.state).resolveInner(context.pos, -1)
  if (dontComplete.includes(inner.name) || afterDot(context)) return null
  let word = context.matchBefore(/[\w$\xa1-￿]+$/)
  if (!word && !context.explicit) return null
  let seen = new Set(), options = []
  let add = (label, type) => {
    if (seen.has(label)) return
    seen.add(label)
    options.push({label, type})
  }
  for (let pos = inner; pos; pos = pos.parent)
    if (ScopeNodes.has(pos.name)) scopeNames(context.state, pos, add)
  return {options, from: word ? word.from : context.pos, validFor: Identifier}
}

function memberOptions(signatures) {
  let byName = new Map()
  for (let sig of signatures) {
    let paren = sig.indexOf("(")
    let name = paren < 0 ? sig : sig.slice(0, paren)
    let args = paren < 0 ? "" : sig.slice(paren)
    if (!byName.has(name)) byName.set(name, [])
    if (args) byName.get(name).push(args)
  }
  return [...byName].map(([label, args]) => ({
    label,
    type: args.length ? "method" : "property",
    detail: args.join(" ") || undefined
  }))
}

const staticOptions = {}
for (let name in staticMembers) staticOptions[name] = memberOptions(staticMembers[name])

const instanceOptions = memberOptions(Object.values(instanceMembers).flat())

function fileClasses(state) {
  let classes = new Map()
  syntaxTree(state).topNode.cursor().iterate(node => {
    if (node.name != "ClassDeclaration") return
    let decl = node.node
    let name = children(decl, "ClassName")[0]
    let body = children(decl, "ClassBody")[0]
    if (!name || !body) return false
    let statics = [], instance = []
    for (let method of children(body, "MethodDeclaration")) {
      let label = methodName(state, method)
      if (!label) continue
      let onClass = children(method, "static").length || children(method, "construct").length
      ;(onClass ? statics : instance).push({label, type: "method"})
    }
    classes.set(text(state, name), {statics, instance})
    return false
  })
  return classes
}

/// Completes method names after a dot. After a class name, it offers that
/// class's static methods and constructors. After anything else, it offers
/// the instance methods of the core classes and of classes in the file.
export function memberCompletionSource(context) {
  let inner = syntaxTree(context.state).resolveInner(context.pos, -1)
  if (dontComplete.includes(inner.name)) return null
  let member = context.matchBefore(/\.\w*$/)
  if (!member) return null
  let line = context.state.doc.lineAt(member.from)
  let before = context.state.sliceDoc(line.from, member.from)
  // `0..1` is a range.
  if (before.endsWith(".")) return null
  let receiver = /([A-Za-z_]\w*)\s*$/.exec(before)
  let name = receiver ? receiver[1] : null
  let classes = fileClasses(context.state)
  let options
  if (name && classes.has(name)) options = classes.get(name).statics
  else if (name && staticOptions[name]) options = staticOptions[name]
  else if (name && /^[A-Z]/.test(name)) options = []
  else {
    options = [...instanceOptions]
    for (let cls of classes.values()) options.push(...cls.instance)
  }
  let seen = new Set()
  options = options.filter(o => !seen.has(o.label) && seen.add(o.label))
  return {options, from: member.from + 1, validFor: Identifier}
}

const globals = snippets.concat(
  keywords.map(label => ({label, type: "keyword"})),
  coreClasses.map(label => ({label, type: "class"}))
)

const globalList = completeFromList(globals)

/// Completes snippets, keywords and the core classes.
export function globalCompletionSource(context) {
  let inner = syntaxTree(context.state).resolveInner(context.pos, -1)
  if (dontComplete.includes(inner.name) || afterDot(context)) return null
  return globalList(context)
}
