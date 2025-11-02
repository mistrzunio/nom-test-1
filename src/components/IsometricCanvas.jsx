import React, { useRef, useEffect, useState } from 'react'
import { PALETTE } from './Palette'

// Tile size in pixels
const TILE_W = 80
const TILE_H = 40

function isoToScreen(x, y) {
  return {
    x: (x - y) * (TILE_W / 2),
    y: (x + y) * (TILE_H / 2)
  }
}

function drawTilePath(ctx, cx, cy) {
  ctx.beginPath()
  ctx.moveTo(cx, cy - TILE_H / 2)
  ctx.lineTo(cx + TILE_W / 2, cy)
  ctx.lineTo(cx, cy + TILE_H / 2)
  ctx.lineTo(cx - TILE_W / 2, cy)
  ctx.closePath()
}

function keyFor(x, y) {
  return `${x},${y}`
}

function pseudoRand(x, y) {
  // deterministic pseudo-random based on coords
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123
  return s - Math.floor(s)
}

export default function IsometricCanvas() {
  const canvasRef = useRef(null)
  const [tiles, setTiles] = useState(new Map())
  const offsetRef = useRef({ x: 0, y: 0 })
  const scaleRef = useRef(1)
  const draggingRef = useRef(false)
  const lastPosRef = useRef({ x: 0, y: 0 })

  // Load persisted colors and generate typed tiles
  useEffect(() => {
    const saved = localStorage.getItem('vibcol:colors')
    const colors = {}
    if (saved) {
      try { Object.assign(colors, JSON.parse(saved)) } catch (e) { console.warn('failed to load saved colors', e) }
    }

    const map = new Map()
    // initial tile range (chunk)
    const range = 40
    for (let x = -range; x <= range; x++) {
      for (let y = -range; y <= range; y++) {
        // simple procedural rules to create streets and buildings
        const r = pseudoRand(x, y)
        let type = 'building'
        if (x % 6 === 0 || y % 6 === 0) type = 'street'
        if ((x % 12 === 0 && y % 12 === 0) || r > 0.995) type = 'tower'
        const heightLevels = type === 'building' ? (1 + Math.floor(r * 3)) : (type === 'tower' ? 4 : 0)
        const k = keyFor(x, y)
        map.set(k, { x, y, type, heightLevels, colorIndex: typeof colors[k] === 'number' ? colors[k] : -1 })
      }
    }
    setTiles(map)
  }, [])

  // draw
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    function resize() {
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.floor(canvas.clientWidth * dpr)
      canvas.height = Math.floor(canvas.clientHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      render()
    }

    function render() {
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
      ctx.save()
      // apply pan/zoom
      ctx.translate(canvas.clientWidth / 2 + offsetRef.current.x, canvas.clientHeight / 2 + offsetRef.current.y)
      ctx.scale(scaleRef.current, scaleRef.current)

  // sort tiles by depth (x+y + height) so tall buildings occlude tiles behind them
  const tileArray = Array.from(tiles.values()).sort((a, b) => (a.x + a.y + (a.heightLevels || 0) * 0.5) - (b.x + b.y + (b.heightLevels || 0) * 0.5))

      for (const t of tileArray) {
        const p = isoToScreen(t.x, t.y)
        // base draw for streets
        if (t.type === 'street') {
          drawTilePath(ctx, p.x, p.y)
          ctx.fillStyle = '#cfcfcf'
          ctx.fill()
          ctx.strokeStyle = '#bdbdbd'
          ctx.stroke()
          continue
        }

        // towers: keep simple but shaded
        if (t.type === 'tower') {
          drawTilePath(ctx, p.x, p.y)
          ctx.fillStyle = '#d3d6ff'
          ctx.fill()
          ctx.strokeStyle = '#9aa0ff'
          ctx.stroke()
          ctx.beginPath()
          ctx.ellipse(p.x, p.y - TILE_H * 0.35, TILE_W * 0.15, TILE_H * 0.12, 0, 0, Math.PI * 2)
          ctx.fillStyle = '#bdb8ff'
          ctx.fill()
          continue
        }

  // building: draw an isometric block with top/left/right faces and shading
  const baseSeed = pseudoRand(t.x, t.y)
  const heightLevels = t.heightLevels || 1
  const heightPx = heightLevels * (TILE_H * 0.9)

        // choose base color: user override wins
        const baseColor = (t.colorIndex >= 0) ? PALETTE[t.colorIndex] : (['#e9d6b8', '#ecdcc0', '#e6d4a3'][Math.floor(baseSeed * 3)])

        // helper to shade hex colors
        function shade(hex, percent) {
          const h = hex.replace('#','')
          const num = parseInt(h,16)
          let r = (num >> 16) + Math.round(255 * percent)
          let g = ((num >> 8) & 0x00FF) + Math.round(255 * percent)
          let b = (num & 0x0000FF) + Math.round(255 * percent)
          r = Math.max(0, Math.min(255, r))
          g = Math.max(0, Math.min(255, g))
          b = Math.max(0, Math.min(255, b))
          return `rgb(${r},${g},${b})`
        }

        // decide a visual shape variant to create irregular footprints
        const shapeRoll = baseSeed
        const shapeType = shapeRoll < 0.33 ? 'regular' : (shapeRoll < 0.66 ? 'wide-right' : 'l-shape')
        const extraW = (shapeType === 'wide-right') ? TILE_W * 0.45 : 0

        // top face (diamond shifted up by heightPx). For wide shapes, make a small extension on the right
        ctx.beginPath()
        ctx.moveTo(p.x, p.y - heightPx - TILE_H / 2)
        ctx.lineTo(p.x + TILE_W / 2, p.y - heightPx)
        if (extraW) ctx.lineTo(p.x + TILE_W / 2 + extraW, p.y - heightPx + TILE_H * 0.15)
        ctx.lineTo(p.x, p.y - heightPx + TILE_H / 2)
        ctx.lineTo(p.x - TILE_W / 2, p.y - heightPx)
        ctx.closePath()
        ctx.fillStyle = shade(baseColor, 0.08)
        ctx.fill()
        ctx.strokeStyle = shade(baseColor, -0.2)
        ctx.stroke()

        // left face (unchanged)
        ctx.beginPath()
        ctx.moveTo(p.x - TILE_W/2, p.y)
        ctx.lineTo(p.x, p.y + TILE_H/2)
        ctx.lineTo(p.x, p.y + TILE_H/2 - heightPx)
        ctx.lineTo(p.x - TILE_W/2, p.y - heightPx)
        ctx.closePath()
        ctx.fillStyle = shade(baseColor, -0.12)
        ctx.fill()
        ctx.strokeStyle = shade(baseColor, -0.28)
        ctx.stroke()

        // right face (may include small extra block for wide-right)
        ctx.beginPath()
        ctx.moveTo(p.x + TILE_W/2, p.y)
        ctx.lineTo(p.x, p.y + TILE_H/2)
        ctx.lineTo(p.x, p.y + TILE_H/2 - heightPx)
        ctx.lineTo(p.x + TILE_W/2, p.y - heightPx)
        ctx.closePath()
        ctx.fillStyle = shade(baseColor, -0.24)
        ctx.fill()
        ctx.strokeStyle = shade(baseColor, -0.38)
        ctx.stroke()

        if (extraW) {
          // draw a small additional right-side rooftop to simulate an irregular extension
          const ex = extraW
          ctx.beginPath()
          ctx.moveTo(p.x + TILE_W/2, p.y - heightPx)
          ctx.lineTo(p.x + TILE_W/2 + ex, p.y - heightPx + TILE_H * 0.15)
          ctx.lineTo(p.x + TILE_W/2 + ex, p.y - heightPx + TILE_H * 0.15 + TILE_H * 0.4)
          ctx.lineTo(p.x + TILE_W/2, p.y - heightPx + TILE_H * 0.4)
          ctx.closePath()
          ctx.fillStyle = shade(baseColor, 0.02)
          ctx.fill()
          ctx.strokeStyle = shade(baseColor, -0.25)
          ctx.stroke()
        }

        // (removed small rooftop decorations and chimneys per user preference)
      }
      ctx.restore()
    }

    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [tiles])

  // helper: map screen/client pointer to grid coords (inverse of isoToScreen)
  function pointerToTile(ev) {
    // Basic inverse projection to get a candidate tile center
    // We will then perform polygon hit tests on nearby tiles to find visible face/roof
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const clientX = ev.clientX - rect.left
    const clientY = ev.clientY - rect.top

    // translate to canvas center + pan
    let sx = clientX - (canvas.clientWidth / 2 + offsetRef.current.x)
    let sy = clientY - (canvas.clientHeight / 2 + offsetRef.current.y)
    // account for zoom
    sx = sx / scaleRef.current
    sy = sy / scaleRef.current

    const a = TILE_W / 2
    const b = TILE_H / 2
    const gx = (sx / a + sy / b) / 2
    const gy = (sy / b - sx / a) / 2
    return { gx, gy }
  }

  // point in polygon (ray-casting)
  function pointInPoly(px, py, poly) {
    let inside = false
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1]
      const xj = poly[j][0], yj = poly[j][1]
      const intersect = ((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi + 0.0000001) + xi)
      if (intersect) inside = !inside
    }
    return inside
  }

  // hit test: check nearby tiles' roof/left/right polygons in screen coords and return first match
  function hitTestAtPointer(ev) {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const clientX = ev.clientX - rect.left
    const clientY = ev.clientY - rect.top

    // center and scale
    const cx = canvas.clientWidth / 2 + offsetRef.current.x
    const cy = canvas.clientHeight / 2 + offsetRef.current.y
    const s = scaleRef.current

    // candidate center from inverse projection
    const { gx, gy } = pointerToTile(ev)
    const centerX = Math.round(gx)
    const centerY = Math.round(gy)

    // search neighborhood
    const radius = 3
    const candidates = []
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dy = -radius; dy <= radius; dy++) {
        const tx = centerX + dx
        const ty = centerY + dy
        const k = keyFor(tx, ty)
        if (!tiles.has(k)) continue
        const t = tiles.get(k)
        const p = isoToScreen(t.x, t.y)
        const heightPx = (t.heightLevels || 0) * (TILE_H * 0.9)

        // build polygons in local iso coords
        const baseSeed = pseudoRand(t.x, t.y)
        const shapeRoll = baseSeed
        const shapeType = shapeRoll < 0.33 ? 'regular' : (shapeRoll < 0.66 ? 'wide-right' : 'l-shape')
        const extraW = (shapeType === 'wide-right') ? TILE_W * 0.45 : 0
        const top = extraW ? [
          [p.x, p.y - heightPx - TILE_H / 2],
          [p.x + TILE_W / 2, p.y - heightPx],
          [p.x + TILE_W / 2 + extraW, p.y - heightPx + TILE_H * 0.15],
          [p.x, p.y - heightPx + TILE_H / 2],
          [p.x - TILE_W / 2, p.y - heightPx]
        ] : [
          [p.x, p.y - heightPx - TILE_H / 2],
          [p.x + TILE_W / 2, p.y - heightPx],
          [p.x, p.y - heightPx + TILE_H / 2],
          [p.x - TILE_W / 2, p.y - heightPx]
        ]
        const left = [
          [p.x - TILE_W/2, p.y],
          [p.x, p.y + TILE_H/2],
          [p.x, p.y + TILE_H/2 - heightPx],
          [p.x - TILE_W/2, p.y - heightPx]
        ]
        const right = [
          [p.x + TILE_W/2, p.y],
          [p.x, p.y + TILE_H/2],
          [p.x, p.y + TILE_H/2 - heightPx],
          [p.x + TILE_W/2, p.y - heightPx]
        ]

        // convert to screen coords
        const conv = poly => poly.map(([vx, vy]) => [cx + vx * s, cy + vy * s])
        const shapes = [{ name: 'top', poly: conv(top) }, { name: 'left', poly: conv(left) }, { name: 'right', poly: conv(right) }]
        candidates.push({ k, t, depth: t.x + t.y + (t.heightLevels || 0) * 0.5, shapes })
      }
    }

    // sort by depth descending (topmost first)
    candidates.sort((a, b) => b.depth - a.depth)

    for (const c of candidates) {
      for (const sshape of c.shapes) {
        if (pointInPoly(clientX, clientY, sshape.poly)) {
          return { key: c.k, tile: c.t, shape: sshape.name }
        }
      }
    }
    return null
  }

  // pointer handlers for pan and click
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    function toCanvasCoords(ev) {
      const rect = canvas.getBoundingClientRect()
      const x = ev.clientX - rect.left
      const y = ev.clientY - rect.top
      return { x, y }
    }

    function handleDown(ev) {
      draggingRef.current = true
      lastPosRef.current = toCanvasCoords(ev)
      canvas.setPointerCapture(ev.pointerId)
    }

    function handleMove(ev) {
      if (!draggingRef.current) return
      const pos = toCanvasCoords(ev)
      const dx = pos.x - lastPosRef.current.x
      const dy = pos.y - lastPosRef.current.y
      offsetRef.current.x += dx
      offsetRef.current.y += dy
      lastPosRef.current = pos
      // trigger re-render
      setTiles(new Map(tiles))
    }

    function handleUp(ev) {
      draggingRef.current = false
      try { canvas.releasePointerCapture(ev.pointerId) } catch (e) {}
    }

    function handleWheel(ev) {
      ev.preventDefault()
      const delta = -ev.deltaY
      const factor = delta > 0 ? 1.1 : 0.9
      scaleRef.current = Math.max(0.2, Math.min(3, scaleRef.current * factor))
      setTiles(new Map(tiles))
    }

    function handleClick(ev) {
      // use polygon hit test to find visible element (roof/left/right)
      const hit = hitTestAtPointer(ev)
      if (!hit) return
      const k = hit.key
      const t = tiles.get(k)
      if (!t) return
      const newTiles = new Map(tiles)
      const cur = (typeof t.colorIndex === 'number' && t.colorIndex >= 0) ? t.colorIndex : -1
      const next = (cur + 1) % PALETTE.length
      newTiles.set(k, { ...t, colorIndex: next })
      setTiles(newTiles)
      // persist
      persistColors(newTiles)
    }

    function persistColors(map) {
      const obj = {}
      for (const [k, v] of map.entries()) {
        if (v.colorIndex >= 0) obj[k] = v.colorIndex
      }
      try { localStorage.setItem('vibcol:colors', JSON.stringify(obj)) } catch (e) {}
    }

    canvas.addEventListener('pointerdown', handleDown)
    canvas.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    canvas.addEventListener('click', handleClick)
    canvas.addEventListener('wheel', handleWheel, { passive: false })

    return () => {
      canvas.removeEventListener('pointerdown', handleDown)
      canvas.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      canvas.removeEventListener('click', handleClick)
      canvas.removeEventListener('wheel', handleWheel)
    }
  }, [tiles])

  return (
    <div className="canvas-wrap">
      <canvas ref={canvasRef} className="iso-canvas" />
    </div>
  )
}
