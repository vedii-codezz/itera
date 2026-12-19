import { ShaderGradient, ShaderGradientCanvas } from '@shadergradient/react'
import { useState } from 'react'
import { cssColor } from './particleRenderer.js'

const hex = (name) => `#${cssColor(name).map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('')}`

/** The slow colour field behind the Landing page's particles. Dark colours only, so text stays readable. */
export default function GradientBackground({ animate }) {
  const [[bg, surface]] = useState(() => ['bg', 'surface'].map(hex))

  return (
    <ShaderGradientCanvas pixelDensity={0.5} pointerEvents="none" style={{ position: 'absolute', inset: 0 }}>
      <ShaderGradient
        type="waterPlane"
        animate={animate ? 'on' : 'off'}
        uSpeed={0.2}
        lightType="3d"
        brightness={0.8}
        grain="off"
        color1={surface}
        color2={bg}
        color3={surface}
      />
    </ShaderGradientCanvas>
  )
}
