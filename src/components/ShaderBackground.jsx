import { ShaderGradient, ShaderGradientCanvas } from '@shadergradient/react'
import { palette } from '../styles/palette.js'

export default function ShaderBackground({ animate }) {
  return (
    <ShaderGradientCanvas
      pixelDensity={1}
      pointerEvents="none"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      {/* TODO: tune the look */}
      <ShaderGradient
        type="waterPlane"
        animate={animate ? 'on' : 'off'}
        uSpeed={0.2}
        lightType="3d"
        brightness={0.8}
        color1={palette.mint}
        color2={palette.flashlight}
        color3={palette.black}
      />
    </ShaderGradientCanvas>
  )
}
