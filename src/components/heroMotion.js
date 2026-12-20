// Pure: how the particles move.

/** The design guide's starting values. Radius and size are CSS pixels; the rest are per frame at 60 a second. */
export const particleConfig = {
  interactionRadius: 110,
  repulsionStrength: 0.35,
  returnStrength: 0.08,
  friction: 0.92,
  particleSize: 1.3,
  idleDrift: 0.15,
}

/**
 * Moves each particle's offset from its assigned place on by `dt` seconds, changing `offsets` and
 * `velocities` (x, y pairs) in place. `positions` is the particle buffer, five numbers each.
 */
export function stepOffsets({ offsets, velocities }, positions, dt, pointer, time = 0, config = particleConfig) {
  const { interactionRadius: radius, repulsionStrength, returnStrength, friction, idleDrift } = config
  // Frames at 60 a second that have passed. Capped, so a long pause does not throw particles away.
  let left = Math.min(dt * 60, 4)
  while (left > 1e-6) {
    const k = Math.min(left, 1)
    left -= k
    const damp = friction ** k
    for (let i = 0; i < offsets.length; i += 2) {
      const particle = (i / 2) * 5
      let ax = -offsets[i] * returnStrength + Math.sin(time * 1.3 + i) * idleDrift * 0.1
      let ay = -offsets[i + 1] * returnStrength + Math.cos(time * 1.1 + i * 0.7) * idleDrift * 0.1
      if (pointer) {
        const dx = positions[particle] + offsets[i] - pointer.x
        const dy = positions[particle + 1] + offsets[i + 1] - pointer.y
        const distance = Math.hypot(dx, dy)
        if (distance < radius && distance > 0) {
          const push = repulsionStrength * (1 - distance / radius)
          ax += (dx / distance) * push
          ay += (dy / distance) * push
        }
      }
      velocities[i] = (velocities[i] + ax * k) * damp
      velocities[i + 1] = (velocities[i + 1] + ay * k) * damp
      offsets[i] += velocities[i] * k
      offsets[i + 1] += velocities[i + 1] * k
    }
  }
}

const smooth = (t) => t * t * (3 - 2 * t)

/** A swap's curve: what moves right goes over, what moves left goes under. Labels use it too. */
export function swapPoint(from, to, t) {
  const eased = smooth(t)
  const dx = to.x - from.x
  const lift = Math.sign(dx) * Math.min(Math.abs(dx) * 0.35, 36)
  return { x: from.x + dx * eased, y: from.y + (to.y - from.y) * eased - Math.sin(Math.PI * eased) * lift }
}

/**
 * The entrance: each particle lets go of its letter, streams towards the right, then settles. `n` from 0
 * to 1 staggers them.
 */
export function streamPoint(from, to, t, n) {
  const local = smooth(Math.min(Math.max((t - n * 0.25) / 0.75, 0), 1))
  const spread = Math.sin(n * 40) * 90
  const mid = { x: from.x + (to.x - from.x) * 0.7, y: (from.y + to.y) / 2 + spread }
  const a = 1 - local
  return {
    x: a * a * from.x + 2 * a * local * mid.x + local * local * to.x,
    y: a * a * from.y + 2 * a * local * mid.y + local * local * to.y,
  }
}
