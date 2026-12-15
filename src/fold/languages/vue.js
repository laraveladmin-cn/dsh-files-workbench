import { vue } from '@codemirror/lang-vue'

/** Language extension for Vue SFC. */
export function createLanguage() {
  return [vue()]
}
