# VibCol Project Overview

The web application is an interactive, endless coloring page generator focused on an isometric medieval city landscape theme. Users can color predefined areas by clicking to cycle through a palette of up to 12 colors, and scroll infinitely in any direction, with new content procedurally generated as needed. The app must be responsive and work seamlessly on desktops, tablets, and mobile devices, using web technologies for broad accessibility without requiring downloads.

## Requirements

### Functional Requirements
* Content Generation:
    * Procedurally generate an isometric medieval city landscape (e.g., buildings, streets, towers, walls) with high number of dense buildings in tiles or chunks.
    * Start with a central view; expand infinitely as the user scrolls.
    * Ensure generated areas are divided into clickable, colorable regions (e.g., using SVG paths or canvas shapes for fillable zones).
* User Interaction:
    * Clicking on a region cycles through colors from a predefined palette of basic colors (e.g., 12 colors like red, blue, green, etc.).
    * Support touch events for mobile devices (tap instead of click).
    * Infinite scrolling: Detect when the viewport approaches the edge of loaded content and generate/extend in that direction (up, down, left, right, or diagonally).
* Palette Management:
    * Display a fixed palette UI (e.g., color swatches at the bottom or side).
    * Allow customization (e.g., user selects from predefined themes), but default to 12 basic colors.
* View Controls:
    * Smooth scrolling/panning with mouse drag, touch gestures, or arrow keys.
    * Optional zoom in/out for detailed coloring.
* Persistence (Optional Enhancement):
    * Save user-colored state locally (e.g., via localStorage) to resume sessions.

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

