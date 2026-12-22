// Pure geometry for Bars: one snapshot and a width in, positions out. No React.

export const PAD = 8
export const AUX_HEIGHT = 92
const MARKERS = 48 // room above the tallest bar
export const PLOT = 180
const UNDER = 92 // value labels, pointer rows and brackets
export const LABEL_ROW = 12
const AUX_PLOT = 44
const AUX_TOP = 28 // leaves room for the labels and the "next" marker

// When a bar has several roles, the first one here gives the fill.
const FILL_ORDER = ['swap', 'write', 'found', 'compare', 'pivot', 'pointer', 'sorted']

// Value-to-pixel scale with a zero baseline, so negative values hang below it.
function scale(values, top, height) {
  const max = Math.max(0, ...values)
  const min = Math.min(0, ...values)
  const unit = height / (max - min || 1)
  const zero = top + max * unit
  return {
    zero,
    bar(value) {
      const h = Math.max(Math.abs(value) * unit, 2) // zero stays visible
      return { y: value < 0 ? zero : zero - h, height: h }
    },
  }
}

const covers = (highlight, i) =>
  highlight.indices?.includes(i) || (highlight.range && i >= highlight.range[0] && i <= highlight.range[1])

/**
 * @param {import('../engine/types.js').Snapshot} snapshot
 * @param {number} width in pixels
 * @param {{hasAux?: boolean, input?: readonly number[], plot?: number}} [options] `hasAux` reserves the band
 *        above the array; `input` fixes the scale, so that a value keeps its height; `plot` is the height of it
 */
export function layoutBars({ array, highlights, aux = [] }, width, { hasAux = false, input, plot = PLOT } = {}) {
  const top = hasAux ? AUX_HEIGHT : 0
  const slot = (width - 2 * PAD) / Math.max(array.length, 1)
  const barWidth = Math.max(slot * 0.8, 2)
  const x = (i) => PAD + i * slot + (slot - barWidth) / 2

  // Array and aux values share one domain, so the scale does not jump while a key is lifted out.
  const domain = input ?? [...array, ...aux.flatMap((buffer) => buffer.values)]
  const main = scale(domain, top + MARKERS, plot)
  const small = scale(domain, AUX_TOP, AUX_PLOT)
  // Room for the longest value at about 6.6px a character. Too tight for one row: alternate two,
  // so each label has two slots. Too tight for that: none.
  const need = Math.max(1, ...domain.map((v) => String(v).length)) * 6.6 + 2
  const labelRows = slot >= need ? 1 : 2 * slot >= need ? 2 : 0
  const showValues = labelRows > 0
  const extra = labelRows === 2 ? LABEL_ROW : 0 // height of the second row, pushed on to what is below

  const bars = array.map((value, i) => {
    const roles = highlights.filter((h) => h.role !== 'range' && h.role !== 'best' && covers(h, i))
    const names = [...new Set(roles.map((h) => h.role))]
    return {
      i,
      value,
      x: x(i),
      width: barWidth,
      ...main.bar(value),
      roles: names,
      fill: FILL_ORDER.find((role) => names.includes(role)) ?? 'default',
      pointers: roles.filter((h) => h.role === 'pointer').map((h) => h.label),
    }
  })

  const spans = highlights
    .filter((h) => (h.role === 'range' || h.role === 'best') && h.range)
    .map(({ role, range: [from, to] }) => ({ role, x: PAD + from * slot, width: (to - from + 1) * slot }))

  const target = highlights.find((h) => h.role === 'target')
  const gap = target?.gap === undefined ? null : PAD + target.gap * slot

  const buffers = aux.map((buffer) => ({
    label: buffer.label,
    x: x(buffer.start),
    end: PAD + (buffer.start + buffer.values.length) * slot,
    bars: buffer.values.map((value, i) => ({
      value,
      x: x(buffer.start + i),
      width: barWidth,
      ...small.bar(value),
      used: i < buffer.next,
      next: i === buffer.next,
    })),
  }))

  const plotTop = top + MARKERS
  return {
    width,
    height: plotTop + plot + UNDER + extra,
    plotTop,
    plotBottom: plotTop + plot,
    baseline: main.zero,
    slot,
    showValues,
    labelRows,
    extra,
    bars,
    spans,
    gap,
    // One "target" label, over the middle of the matches.
    targetAt: target?.indices?.[Math.floor(target.indices.length / 2)] ?? null,
    buffers,
  }
}
