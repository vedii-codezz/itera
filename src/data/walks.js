// The four worked patterns of the Redesign Guide, as frames over a row of indexed cells. Pure.
// Each frame says what was decided in words before the cells move on, and the last one gives the answer.

/**
 * @typedef {{title: string, caption: string, equation: string, active: number[], dim: number[],
 *            pointers: Object<number, string>, row?: (number|string)[]}} Frame
 *   `row` is the second row, lined up by index; '' is a value not yet known
 * @typedef {{values: number[], target?: number, width?: number, from?: number, to?: number}} WalkInput
 * @typedef {{input: WalkInput, values: number[], rowName?: string, question: string, frames: Frame[], answer: *}} Walk
 */

const indices = (length, keep = () => true) => Array.from({ length }, (_, i) => i).filter(keep)
const signed = (value) => (value < 0 ? `(${value})` : `${value}`)
const sum = (values) => values.reduce((total, value) => total + value, 0)
const added = (values) => `${values.map(signed).join(' + ')} = ${sum(values)}`

/** Sorts a copy, then closes in from both ends. `answer` is the two indices, or null. */
function twoPointers(input) {
  const values = [...input.values].sort((a, b) => a - b)
  const { target } = input
  const frames = []
  let [l, r] = [0, values.length - 1]
  let title = 'Start at opposite ends'
  let answer = null
  const frame = (caption, equation, extra) => ({
    title,
    caption,
    equation,
    active: [l, r],
    dim: indices(values.length, (i) => i < l || i > r),
    pointers: l === r ? { [l]: 'L R' } : { [l]: 'L', [r]: 'R' },
    ...extra,
  })

  while (l < r) {
    const total = values[l] + values[r]
    const equation = `${signed(values[l])} + ${signed(values[r])} = ${total}`
    if (total === target) {
      answer = [l, r]
      frames.push(frame(`${total} equals the target. The pair is at indices ${l} and ${r}.`, equation))
      break
    }
    const over = total > target
    frames.push(
      frame(
        over
          ? `${total} exceeds ${target}. Move R left to try a smaller value.`
          : `${total} is below ${target}. Move L right to try a larger value.`,
        equation,
      ),
    )
    title = over ? `Move R from ${r} to ${r - 1}` : `Move L from ${l} to ${l + 1}`
    if (over) r--
    else l++
  }
  if (answer) {
    const [a, b] = answer.map((i) => values[i])
    frames.push(frame(`Answer: ${a} and ${b}, at indices ${l} and ${r}, add up to ${target}.`, `${signed(a)} + ${signed(b)} = ${target}`, { title: 'Pair found' }))
  } else {
    frames.push(frame(`Answer: L has met R, so no pair adds up to ${target}.`, 'no pair', { title: 'No pair', active: [] }))
  }
  return { values, question: `Target sum ${target}`, frames, answer }
}

/** A window of fixed width, updated by the value that leaves and the one that enters. */
function slidingWindow({ values, width }) {
  const frames = []
  let total = sum(values.slice(0, width))
  let best = { sum: total, from: 0 }
  for (let from = 0; from + width <= values.length; from++) {
    const to = from + width - 1
    const out = values[from - 1]
    const before = total
    if (from > 0) total += values[to] - out
    const improved = from > 0 && total > best.sum
    if (improved) best = { sum: total, from }
    frames.push({
      title: from === 0 ? 'Sum the first window' : `Slide to ${from}–${to}`,
      caption:
        from === 0
          ? `The first ${width} values add up to ${total}. That is the best so far.`
          : `Drop ${out} and add ${values[to]}. ${improved ? `${total} beats the best, so keep it.` : `The best stays ${best.sum}.`}`,
      equation: from === 0 ? added(values.slice(0, width)) : `${before} − ${signed(out)} + ${signed(values[to])} = ${total}`,
      active: indices(values.length, (i) => i >= from && i <= to),
      dim: indices(values.length, (i) => i < from),
      pointers: from === to ? { [from]: 'L R' } : { [from]: 'L', [to]: 'R' },
    })
  }
  const window = values.slice(best.from, best.from + width)
  frames.push({
    title: 'Best window',
    caption: `Answer: the best window is [${window.join(', ')}], with a sum of ${best.sum}.`,
    equation: added(window),
    active: indices(values.length, (i) => i >= best.from && i < best.from + width),
    dim: indices(values.length, (i) => i < best.from || i >= best.from + width),
    pointers: {},
  })
  return { values, question: `Window width ${width}`, frames, answer: best }
}

/** One running total a step, then the query as a subtraction of two of them. */
function prefixSum({ values, from, to }) {
  const totals = values.map((_, i) => sum(values.slice(0, i + 1)))
  const shown = (count) => values.map((_, i) => (i < count ? totals[i] : ''))
  const frames = values.map((value, i) => ({
    title: `Total up to ${i}`,
    caption: i === 0 ? `The first running total is the first value, ${value}.` : `Add ${value} to the total before it, ${totals[i - 1]}.`,
    equation: i === 0 ? `${value}` : `${totals[i - 1]} + ${signed(value)} = ${totals[i]}`,
    active: [i],
    dim: [],
    pointers: { [i]: 'i' },
    row: shown(i + 1),
  }))
  const before = from === 0 ? 0 : totals[from - 1]
  const answer = totals[to] - before
  const range = {
    active: indices(values.length, (i) => i >= from && i <= to),
    dim: indices(values.length, (i) => i < from || i > to),
    pointers: from === to ? { [from]: 'from to' } : { [from]: 'from', [to]: 'to' },
    row: totals,
    equation: `${totals[to]} − ${signed(before)} = ${answer}`,
  }
  frames.push(
    {
      ...range,
      title: 'Subtract two totals',
      caption:
        from === 0
          ? `The range starts at 0, so subtract zero from the total at index ${to}.`
          : `Take the total at index ${to} and remove what came before index ${from}.`,
    },
    { ...range, title: 'Answer', caption: `Answer: the values from index ${from} to ${to} add up to ${answer}.` },
  )
  return { values, rowName: 'Total', question: `Query: indices ${from} to ${to}`, frames, answer }
}

/** For each value the next greater one to its right. Indices wait on a stack until one arrives. */
function monotonicStack({ values }) {
  const answers = values.map(() => '')
  const stack = []
  const frames = []
  values.forEach((value, i) => {
    const popped = []
    while (stack.length && values[stack.at(-1)] < value) {
      const j = stack.pop()
      answers[j] = value
      popped.unshift(j)
    }
    const top = stack.at(-1)
    stack.push(i)
    frames.push({
      title: popped.length ? `${value} answers ${popped.length}` : `Push ${value}`,
      caption: popped.length
        ? `${value} exceeds ${popped.map((j) => values[j]).join(' and ')}. Record ${value} for ${popped.length > 1 ? 'them' : 'it'}, then push index ${i}.`
        : top === undefined
          ? `Nothing is waiting. Push index ${i}.`
          : `${value} does not exceed ${values[top]}. Push index ${i} to wait above it.`,
      equation: `stack [${stack.join(', ')}]`,
      active: [i, ...popped],
      dim: [],
      pointers: { [i]: 'i' },
      row: [...answers],
    })
  })
  const answer = answers.map((found) => (found === '' ? '-' : found))
  frames.push({
    title: 'Mark the rest',
    caption: `Answer: [${answer.join(', ')}]. An index still on the stack has no greater value after it.`,
    equation: `stack [${stack.join(', ')}]`,
    active: [],
    dim: [],
    pointers: {},
    row: answer,
  })
  return { values, rowName: 'Next greater', question: 'Next greater value of each', frames, answer }
}

const pick = (random, min, max) => min + Math.floor(random() * (max - min + 1))
const list = (random, min, max) => Array.from({ length: pick(random, 6, 8) }, () => pick(random, min, max))

/**
 * By Approach Sketch pattern id: how to walk an input, the guide's example, and how to draw a new one.
 * `field` is the extra number the input dialog asks for.
 */
export const WALKS = {
  'two-pointers': {
    run: twoPointers,
    field: 'target',
    example: { values: [1, 3, 4, 6, 8, 9, 11, 13], target: 10 },
    random: (random = Math.random) => {
      const values = list(random, 1, 20)
      const i = pick(random, 0, values.length - 2)
      // The sum of two of them, held to the range a target may have.
      return { values, target: Math.min(20, values[i] + values[i + 1]) }
    },
  },
  'sliding-window': {
    run: slidingWindow,
    field: 'width',
    example: { values: [2, 1, 5, 1, 3, 2, 6], width: 3 },
    random: (random = Math.random) => {
      const values = list(random, 1, 9)
      return { values, width: pick(random, 2, 4) }
    },
  },
  'prefix-sum': {
    run: prefixSum,
    example: { values: [3, -1, 4, 2, -3, 5], from: 1, to: 5 },
    random: (random = Math.random) => {
      const values = list(random, -9, 9)
      const from = pick(random, 0, values.length - 2)
      return { values, from, to: pick(random, from + 1, values.length - 1) }
    },
  },
  stack: {
    run: monotonicStack,
    example: { values: [2, 5, 3, 6, 1, 8] },
    random: (random = Math.random) => ({ values: list(random, 1, 9) }),
  },
}
