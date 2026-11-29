<!-- NOTE: README.md is generated from src/README.md -->

# codemirror-lang-wren ![NPM Version](https://img.shields.io/npm/v/@exercism/codemirror-lang-wren)

This package implements Wren language support for the
[CodeMirror](https://codemirror.net/6/) code editor.  Originally derived from the JavaScript grammar and language support.

The project page for [CodeMirror](https://codemirror.net/6/) has more information, a
number of [examples](https://codemirror.net/6/examples/) and the
[documentation](https://codemirror.net/6/docs/).

This code is released under an
[MIT license](https://github.com/codemirror/lang-wren/tree/main/LICENSE).

### Language Support + Lezer Grammar

This includes both the CodeMirror `LanguageSupport` and the `LRLanguage` grammar all bundled into a single small repository with a simple build process.


### Maintainers
There is a very rough developer tool in `devtool` that can be used for testing.

```
npm run build-devtool
```

The parser tests are in `test/cases`, and the completion tests are in
`test/test-completion.js`. After changing the grammar, run
`npm run build-grammar` before the tests.

```
npm test
```



### API Reference
<dl>
<dt id="user-content-wren">
  <code>wren() → <a href="https://codemirror.net/6/docs/ref#language.LanguageSupport">LanguageSupport</a></code></dt>

<dd><p>Wren support. Includes completion of snippets, keywords, core classes,
the names in scope at the cursor, and methods after a dot.</p>
</dd>

<dt id="user-content-wrenlanguage">
  <code>wrenLanguage: <a href="https://codemirror.net/6/docs/ref#language.LRLanguage">LRLanguage</a></code></dt>

<dd><p>A language provider based on the Lezer Wren
parser provided in this very same package, extended with
highlighting and indentation information.</p>
</dd>

<dt>
  <code>lezerParser: <a href="https://lezer.codemirror.net/docs/ref/#lezer.Parser">Lezer#Parser</a></code></dt>

<dd><p>Lezer Wren parser.</p>
</dd>


<dt id="user-content-snippets">
  <code>snippets: <a href="https://codemirror.net/6/docs/ref#autocomplete.Completion">Completion</a>[]</code></dt>

<dd><p>A collection of simple Wren-related
<a href="https://codemirror.net/6/docs/ref/#autocomplete.snippet">snippets</a>.</p>
</dd>

<dt id="user-content-localcompletionsource">
  <code>localCompletionSource: <a href="https://codemirror.net/6/docs/ref#autocomplete.CompletionSource">CompletionSource</a></code></dt>

<dd><p>Completes the variables, parameters, classes, methods and fields
that are in scope at the cursor.</p>
</dd>

<dt id="user-content-membercompletionsource">
  <code>memberCompletionSource: <a href="https://codemirror.net/6/docs/ref#autocomplete.CompletionSource">CompletionSource</a></code></dt>

<dd><p>Completes methods after a dot. After a class name, it offers the
class's static methods and constructors. After any other value, it offers
the instance methods of the core classes and of the classes in the file.</p>
</dd>

<dt id="user-content-globalcompletionsource">
  <code>globalCompletionSource: <a href="https://codemirror.net/6/docs/ref#autocomplete.CompletionSource">CompletionSource</a></code></dt>

<dd><p>Completes snippets, keywords and the core classes.</p>
</dd>
