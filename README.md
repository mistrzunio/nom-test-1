# VibCol Project Overview

The web application is an interactive, endless coloring page generator focused on an isometric medieval city landscape theme. Users can color predefined areas by clicking to cycle through a palette of up to 12 colors, and scroll infinitely in any direction, with new content procedurally generated as needed. The app must be responsive and work seamlessly on desktops, tablets, and mobile devices, using web technologies for broad accessibility without requiring downloads.

## Requirements

### Functional Requirements
* Content Generation:
    * (CC-11) Procedurally generate an isometric medieval city landscape (e.g., buildings, streets, towers, walls) with high number of dense buildings in tiles or chunks.
    * (CC-12) Start with a central view; expand infinitely as the user scrolls.
    * (CC-13) Ensure generated areas are divided into clickable, colorable regions (e.g., using SVG paths or canvas shapes for fillable zones).
* User Interaction:
    * (UI-11) Clicking on a region cycles through colors from a predefined palette of basic colors (e.g., 12 colors like red, blue, green, etc.).
    * (UI-12) Support touch events for mobile devices (tap instead of click).
    * (UI-13) Infinite scrolling: Detect when the viewport approaches the edge of loaded content and generate/extend in that direction (up, down, left, right, or diagonally).
* Palette Management:
    * (PL-11) Display a fixed palette UI (e.g., color swatches at the bottom or side).
    * (PL-12) Allow customization (e.g., user selects from predefined themes), but default to 12 basic colors.
* View Controls:
    * (VV-11) Smooth scrolling/panning with mouse drag, touch gestures, or arrow keys.
    * (VV-12) Optional zoom in/out for detailed coloring.
* Persistence (Optional Enhancement):
    * (PR-11) Save user-colored state locally (e.g., via localStorage) to resume sessions.

### Non-Functional Requirements
* Compatibility: Responsive design for all devices (mobile, tablet, desktop) using media queries and touch-friendly interactions. Target modern browsers (Chrome, Firefox, Safari, Edge).
* Performance: Efficient generation to avoid lag; 
* Accessibility: Keyboard navigation
* Security: No server-side data storage; all client-side to minimize risks.
* Scalability: Handle large generated areas without memory overload (e.g., unload distant chunks).
Technology Stack
* Frontend Framework: React.js for component-based UI, state management, and virtual DOM efficiency. Alternatives: Vanilla JS if keeping it lightweight, or Vue.js for simplicity.
* Graphics Rendering: HTML5 Canvas for raster-based drawing (faster for large areas) or SVG for vector scalability and easier region detection.
* Procedural Generation: JavaScript libraries like Perlin noise (via noise.js) for city layout, or custom algorithms for isometric tiling.
* State Management: React Context for tracking colored regions and palette.
* Styling: CSS with Tailwind CSS or Bootstrap for responsive layouts.
* Build Tools: Vite 
* Testing: Jest for unit tests
* Deployment: Host on GitHub Pages for static hosting.

## Architecture
* High-Level Design:
    * Client-Side Only: All logic runs in the browser for simplicity and offline capability.
    * Modular Components:
        * Generator: Module for procedural city creation (e.g., generate chunks as 2D arrays of tiles: building=1, street=2, etc., then render isometrically).
        * Renderer: Draws the view using Canvas/SVG, mapping tiles to shapes with click handlers.
        * Interactor: Handles clicks/taps to color regions, scrolling to trigger generation.
        * Viewport Manager: Tracks current view bounds, loads/unloads chunks dynamically (infinite canvas technique).
    * Data Flow: Use a grid system where each cell has coordinates, type, and color state. Generate new grids on scroll edges.
* Isometric Projection: Convert 2D grid to isometric view using math formulas (e.g., x’ = (x - y) * tileWidth / 2, y’ = (x + y) * tileHeight / 2).
* Coloring Mechanism: Each region as a polygon/path; on click, detect hit (Canvas hit regions or SVG element query), then update fill color from palette cycle.


## Getting started (local)

This repository contains a minimal Vite + React prototype of the VibCol app.

Requirements: Node.js 18+ and npm.

To run locally:

1. Install dependencies:

    npm install

2. Start the dev server:

    npm run dev

Open http://localhost:5173 in your browser. Use drag to pan the isometric scene, wheel to zoom, and click tiles to cycle through the palette. Colored state is persisted to localStorage.

Notes and next steps:
- The current prototype generates a large initial grid and demonstrates pan/zoom/click/persist behavior. For a full implementation you can:
  - Implement chunked infinite generation and unloading of distant chunks.
  - Replace the simple diamond tiles with richer procedurally generated building polygons.
  - Add keyboard accessibility and more robust hit-testing if the map grows large.



# Prompts: 
```
# GPT-5-mini

Develop vibcol app accoding to the specification in README.md

# Fix 1
In result of testing, there is only grid visible, no landspace elements as stated in requirement (CC-11)  Procedurally generate an isometric medieval city landscape (e.g., buildings, streets, towers, walls) with high number of dense buildings in tiles or chunks.
Additionally, it colors wrong grid cell on click
Fix above problems  

# Fix 2
Improve building visuals, introduce diverse buildings of multipe types. 

Also following requirement does not seem to work: (UI-11) Clicking on a region cycles through colors from a predefined palette of basic colors (e.g., 12 colors like red, blue, green, etc.).

# fix 3 
Add richer building geometry (separate roof materials, windows, doors) and occlusion for tall buildings (overlapping depth handling).

Also improve click detection logic: currently it detects click on building floor only. Floor is usually invisible because it is obstructed by building in front of it. Instead detect click on visible elements as walls and roof


# fix 4
There is small rectangle artifact visible above top corner of some buildings, it seem to be corelated with building heighs at is not visible for buildings lower than 2 blocks 

Also I would preffer having diverse buildings of irregular shapes 

# fix 5 
Remove rooftoops and chimneys as they look offset
```
