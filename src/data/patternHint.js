// Pure and local: the pasted text never leaves the browser.
import { patterns } from './patterns.js'

const phrase = (words) => new RegExp(`\\b${words.replaceAll(' ', '[\\s-]+')}(s|ing)?\\b`, 'i')
const matches = (keywords, text) => keywords.filter((k) => phrase(k).test(text))
// A longer phrase counts for more.
const score = (keywords, text) => matches(keywords, text).reduce((sum, k) => sum + k.split(' ').length ** 2, 0)

/**
 * Up to two pattern ids whose keywords appear in the text, best first.
 *
 * @param {string} text
 * @returns {string[]}
 */
export function suggest(text) {
  return patterns
    .map(({ id, keywords, strong = [], weak = [] }) => {
      const total = score(keywords, text) + 2 * score(strong, text)
      return { id, score: total && total + matches(weak, text).length / 10 }
    })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map(({ id }) => id)
}

/**
 * The example of a pattern with the most keywords in the text. `generic` means none did, so it is the first one.
 *
 * @param {import('./patterns.js').Pattern} pattern
 * @param {string} text
 */
export function pickExample({ examples }, text) {
  const scores = examples.map((e) => matches(e.keywords, text).length)
  const best = Math.max(...scores)
  return { example: examples[scores.indexOf(best)], generic: best === 0 }
}
