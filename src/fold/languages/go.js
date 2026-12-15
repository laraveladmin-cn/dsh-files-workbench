import { go } from '@codemirror/lang-go'

/** Language extension for Go. */
export function createLanguage() {
  return [go()]
}
