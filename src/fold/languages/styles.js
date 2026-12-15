import { css } from '@codemirror/lang-css'
import { sass } from '@codemirror/lang-sass'
import { less } from '@codemirror/lang-less'

/** Language extensions for CSS, SCSS, indented Sass and Less. */
export function createLanguage(language) {
  if (language === 'css') return [css()]
  if (language === 'scss') return [sass()]
  if (language === 'sass') return [sass({ indented: true })]
  if (language === 'less') return [less()]
  return []
}
