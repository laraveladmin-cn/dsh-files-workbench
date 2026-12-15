import { javascript } from '@codemirror/lang-javascript'

/** Language extensions for the JS/TS/JSX/TSX family. */
export function createLanguage(language) {
  if (language === 'js') return [javascript()]
  if (language === 'jsx') return [javascript({ jsx: true })]
  if (language === 'ts') return [javascript({ typescript: true })]
  if (language === 'tsx') return [javascript({ typescript: true, jsx: true })]
  return []
}
