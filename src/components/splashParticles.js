// Pure: turns drawn text into particle positions.

/**
 * Evenly spaced points on the opaque pixels of an image, at most `cap` of them.
 *
 * @param {{data: Uint8ClampedArray, width: number, height: number}} image RGBA, as from getImageData
 * @param {number} cap
 * @returns {{points: Float32Array, spacing: number}} points are x, y pairs
 */
export function samplePoints({ data, width, height }, cap) {
  let filled = 0
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) filled++
  let spacing = Math.max(Math.sqrt(filled / cap), 1)
  for (;;) {
    const found = []
    for (let y = spacing / 2; y < height; y += spacing) {
      for (let x = spacing / 2; x < width; x += spacing) {
        if (data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] > 128) found.push(x, y)
      }
    }
    if (found.length / 2 <= cap) return { points: Float32Array.from(found), spacing }
    spacing *= 1.02
  }
}

