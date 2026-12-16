// Test helper: a clock that only moves when told to.
export function fakeScheduler() {
  let now = 0
  let nextId = 1
  const timers = new Map()
  return {
    setTimeout(fn, ms) {
      timers.set(nextId, { fn, at: now + ms })
      return nextId++
    },
    clearTimeout(id) {
      timers.delete(id)
    },
    advance(ms) {
      const end = now + ms
      for (;;) {
        const due = [...timers].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0]
        if (!due) break
        timers.delete(due[0])
        now = due[1].at
        due[1].fn()
      }
      now = end
    },
    get pending() {
      return timers.size
    },
  }
}
