// Wren's reserved words, and the classes and methods of its core library
// (https://wren.io/modules/core/) and the CLI's "random" module.

export const keywords = ("as break class construct continue else false for foreign if " +
  "import in is null return static super this true var while").split(" ")

export const coreClasses = ("Bool Class Fiber Fn List Map Null Num Object Range " +
  "Sequence String System").split(" ")

// Methods called on a class, as in `Num.fromString("1")`.
export const staticMembers = {
  Fiber: ["abort(message)", "current", "new(function)", "suspend()", "yield()", "yield(value)"],
  Fn: ["new(function)"],
  List: ["filled(size, element)", "new()"],
  Map: ["new()"],
  Num: ["fromString(value)", "infinity", "largest", "maxSafeInteger", "minSafeInteger",
    "nan", "pi", "smallest", "tau"],
  Object: ["same(obj1, obj2)"],
  String: ["fromByte(byte)", "fromCodePoint(codePoint)"],
  System: ["clock", "gc()", "print()", "print(object)", "printAll(sequence)",
    "write(object)", "writeAll(sequence)"],
  Random: ["new()", "new(seed)"],
}

// Methods called on a value, as in `list.count`.
export const instanceMembers = {
  Object: ["toString", "type"],
  Class: ["name", "supertype"],
  Fiber: ["call()", "call(value)", "error", "isDone", "transfer()", "transfer(value)",
    "transferError(error)", "try()", "try(value)"],
  Fn: ["arity", "call()"],
  Sequence: ["all(predicate)", "any(predicate)", "contains(element)", "count",
    "count(predicate)", "each(function)", "isEmpty", "join()", "join(separator)",
    "map(transformation)", "reduce(function)", "reduce(seed, function)", "skip(count)",
    "take(count)", "toList", "where(predicate)"],
  List: ["add(item)", "addAll(other)", "clear()", "indexOf(value)", "insert(index, item)",
    "remove(value)", "removeAt(index)", "sort()", "sort(comparer)", "swap(index0, index1)"],
  Map: ["containsKey(key)", "keys", "remove(key)", "values"],
  Num: ["abs", "acos", "asin", "atan", "atan(x)", "cbrt", "ceil", "clamp(min, max)", "cos",
    "exp", "floor", "fraction", "isInfinity", "isInteger", "isNan", "log", "log2",
    "max(other)", "min(other)", "pow(power)", "round", "sign", "sin", "sqrt", "tan",
    "truncate"],
  Range: ["from", "isInclusive", "max", "min", "to"],
  String: ["bytes", "codePoints", "endsWith(suffix)", "indexOf(search)",
    "indexOf(search, start)", "replace(old, swap)", "split(separator)",
    "startsWith(prefix)", "trim()", "trim(chars)", "trimEnd()", "trimEnd(chars)",
    "trimStart()", "trimStart(chars)"],
  Random: ["float()", "float(end)", "float(start, end)", "int(end)", "int(start, end)",
    "sample(list)", "sample(list, count)", "shuffle(list)"],
}
