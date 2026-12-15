import { html } from '@codemirror/lang-html'

/** Language extension for HTML/XHTML. */
export function createLanguage() {
  return [html()]
}
