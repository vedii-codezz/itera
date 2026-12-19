// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest'
afterEach(() => vi.restoreAllMocks())

/** A fresh copy of the module each time, as the answer is remembered. */
async function load() {
  vi.resetModules()
  return (await import('./particleRenderer.js')).hasFastWebGL
}

const gpu = (name) =>
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    name && { getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 1 }), getParameter: () => name },
  )

test.each([
  ['ANGLE (Intel, Mesa Intel(R) Graphics)', true],
  ['ANGLE (Google, Vulkan (SwiftShader Device))', false],
  ['llvmpipe (LLVM 15.0.7)', false],
  [null, false],
])('%s', async (name, fast) => {
  gpu(name)
  expect((await load())()).toBe(fast)
})

test('probes only once', async () => {
  const probe = gpu('ANGLE (Intel, Mesa Intel(R) Graphics)')
  const hasFastWebGL = await load()
  hasFastWebGL()
  hasFastWebGL()
  expect(probe).toHaveBeenCalledTimes(1)
})
