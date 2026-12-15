import { yaml } from '@codemirror/lang-yaml'

/** Language extension for YAML. */
export function createLanguage() {
  return [yaml()]
}
