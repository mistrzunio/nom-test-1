import React from 'react'
import IsometricCanvas from './components/IsometricCanvas'
import Palette from './components/Palette'

export default function App() {
  return (
    <div className="app-root">
      <header className="app-header">VibCol — Isometric Coloring</header>
      <main className="app-main">
        <IsometricCanvas />
      </main>
      <aside className="app-palette">
        <Palette />
      </aside>
    </div>
  )
}
