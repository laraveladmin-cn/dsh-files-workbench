import { python } from '@codemirror/lang-python'

/** Language extension for Python. */
export function createLanguage() {
  return [python()]
}
