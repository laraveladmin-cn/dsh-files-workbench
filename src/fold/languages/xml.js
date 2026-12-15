import { xml } from '@codemirror/lang-xml'

/** Language extension for XML. */
export function createLanguage() {
  return [xml()]
}
