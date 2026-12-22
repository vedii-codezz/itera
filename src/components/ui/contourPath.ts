/**
 * The contour: an SVG path along the bottom of the glass bar that is flat, except for a smooth bump under the
 * active item. Pure, so it can be tested without a browser.
 *
 * @param center x of the active item's middle
 * @param halfWidth half the width of the active item
 * @param total width of the whole bar (the path stays inside 0..total)
 * @param base y of the flat part
 * @param rise how far the bump rises above `base` (0 gives a flat line)
 */
export function contourPath(center: number, halfWidth: number, total: number, base: number, rise: number): string {
  const ramp = Math.max(rise * 2.2, 1)
  const inset = 4
  const left = Math.max(center - halfWidth + inset, 0)
  const right = Math.min(center + halfWidth - inset, total)
  const start = Math.max(left - ramp, 0)
  const end = Math.min(right + ramp, total)
  const top = base - rise
  const fmt = (n: number) => Math.round(n * 100) / 100
  const bend = (a: number, b: number) => fmt((b - a) * 0.6)
  return [
    `M ${fmt(start)} ${base}`,
    `C ${fmt(start + bend(start, left))} ${base} ${fmt(left - bend(start, left))} ${top} ${fmt(left)} ${top}`,
    `L ${fmt(right)} ${top}`,
    `C ${fmt(right + bend(right, end))} ${top} ${fmt(end - bend(right, end))} ${base} ${fmt(end)} ${base}`,
  ].join(' ')
}
