// Pure and local: the pasted text never leaves the browser.
import { patterns } from './patterns.js'

const pattern = (phrase) => new RegExp(`\\b${phrase.replaceAll(' ', '[\\s-]+')}s?\\b`, 'i')

/**
 * Up to two pattern ids whose keywords appear in the text, best first. A longer phrase counts for more.
 *
 * @param {string} text
 * @returns {string[]}
 */
export function suggest(text) {
  return patterns
    .map(({ id, keywords }) => ({
      id,
      score: keywords.filter((k) => pattern(k).test(text)).reduce((sum, k) => sum + k.split(' ').length ** 2, 0),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map(({ id }) => id)
}
