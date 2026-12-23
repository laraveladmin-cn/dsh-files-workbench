# Third-party notices

`dist/client.fold-core.js` and the `dist/client.fold-<group>.js` language chunks bundle the
following MIT-licensed CodeMirror 6 and Lezer packages, generated at build time and shipped with this plugin. They are used
for the optional, lazily loaded code-folding preview (DOC-17) and the explicit document editing mode (DOC-34).

- `@codemirror/state` 6.7.6
- `@codemirror/view` 6.44.3
- `@codemirror/language` 6.13.1
- `@codemirror/commands` 6.11.2
- `@codemirror/autocomplete` 6.20.4
- `@codemirror/lint` 6.9.8
- `@lezer/common` 1.5.7
- `@lezer/lr` 1.4.14
- `@codemirror/legacy-modes` 6.5.5 (MIT) — shell and Dockerfile stream modes bundled only into the lazy `dist/client.fold-shell.js` and `dist/client.fold-dockerfile.js` chunks (DOC-22/DOC-23)

## Momoa

- `@humanwhocodes/momoa` 3.3.13 — Apache-2.0; JSON/JSONC/JSON5 AST and tokenizer used by the lazy `dist/client.json.js` chunk. See `vendor/momoa/LICENSE` and `vendor/momoa/NOTICE`.
- `@codemirror/lang-javascript` 6.2.5
- `@codemirror/lang-python` 6.2.1
- `@codemirror/lang-java` 6.0.3
- `@codemirror/lang-cpp` 6.0.3
- `@codemirror/lang-go` 6.0.1
- `@codemirror/lang-rust` 6.0.2
- `@codemirror/lang-php` 6.0.2
- `@codemirror/lang-html` 6.4.12
- `@codemirror/lang-css` 6.3.1
- `@codemirror/lang-sass` 6.0.2
- `@codemirror/lang-less` 6.0.2
- `@codemirror/lang-yaml` 6.1.4
- `@codemirror/lang-sql` 6.10.0
- `@codemirror/lang-xml` 6.1.0
- `@codemirror/lang-vue` 0.1.3
- `@lezer/highlight` 1.2.5 and the `@lezer/*` packages pulled in by the language packages above

All these packages are distributed under the MIT License. Copyright belongs
to Marijn Haverbeke and the respective CodeMirror/Lezer contributors. The MIT
text is:

> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

`esbuild` is a development-only build dependency and is not shipped in the
plugin bundle.
