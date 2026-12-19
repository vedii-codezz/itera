// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest'
import { hasFastWebGL } from './particleRenderer.js'

afterEach(() => vi.restoreAllMocks())

const gpu = (name) =>
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    name && { getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 1 }), getParameter: () => name },
  )

test.each([
  ['ANGLE (Intel, Mesa Intel(R) Graphics)', true],
  ['ANGLE (Google, Vulkan (SwiftShader Device))', false],
  ['llvmpipe (LLVM 15.0.7)', false],
  [null, false],
])('%s', (name, fast) => {
  gpu(name)
  expect(hasFastWebGL()).toBe(fast)
})
