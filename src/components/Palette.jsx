import React from 'react'

const PALETTE = [
  '#ffffff', '#f94144', '#f3722c', '#f9844a', '#f9c74f', '#90be6d', '#43aa8b', '#577590', '#277da1', '#7209b7', '#3a0ca3', '#ff006e'
]

export default function Palette() {
  return (
    <div className="palette">
      <h4>Palette</h4>
      <div className="swatches">
        {PALETTE.map((c, i) => (
          <div key={i} className="swatch" style={{ background: c }} title={c} />
        ))}
      </div>
      <p className="palette-note">Click regions to cycle colors. Drag to pan. Wheel to zoom.</p>
    </div>
  )
}

export { PALETTE }
