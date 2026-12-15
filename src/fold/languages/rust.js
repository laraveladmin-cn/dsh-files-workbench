import { rust } from '@codemirror/lang-rust'

/** Language extension for Rust. */
export function createLanguage() {
  return [rust()]
}
