/** Language extension for PHP, including tag-less PHP snippets. */
import { php } from '@codemirror/lang-php'

/**
 * @param {string} language - language id from the main client.
 * @param {{ plain?: boolean }} [options] - plain mode for files without `<?php`.
 * @returns {import('@codemirror/state').Extension[]}
 */
export function createLanguage(language, options = {}) {
  if (language !== 'php') return []
  return [php(options.plain === true ? { plain: true } : undefined)]
}
