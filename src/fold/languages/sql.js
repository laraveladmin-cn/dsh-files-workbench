import { sql } from '@codemirror/lang-sql'

/** Language extension for SQL. */
export function createLanguage() {
  return [sql()]
}
