import { cpp } from '@codemirror/lang-cpp'

/** Language extension for C and C++. */
export function createLanguage() {
  return [cpp()]
}
