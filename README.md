# PaintCraft 3D

A lightweight 3D voxel paint-shooting game built with Three.js for a Computer Graphics project. Move around a Minecraft-style gallery, aim down sights, and shoot paint onto the canvas to match the reference image using **Boundary Fill**, **Bresenham**, and **Midpoint** algorithms.

## Highlights
- Smooth 3rd-person / 1st-person aiming (`Right Click` or `V`)
- 5 paint colors + White eraser (`1`–`6`)
- 3 Boundary Fill modes: Queue BFS (`Q`), Stack DFS (`E`), and Recursive (`R`)
- 4 levels + Sandbox mode with a magnetic Bresenham pen (`B`)
- Built-in timer and 3D Highscore board

## Quick Start

No `npm install` required. Clone and run:

```bash
git clone https://github.com/HuyLe5923/paintcraft-3d.git
cd paintcraft-3d
node server.mjs --open
```

On Windows, you can also double-click `start_game.bat`.
