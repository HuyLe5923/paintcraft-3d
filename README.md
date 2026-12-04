# PaintCraft 3D

A lightweight 3D voxel paint-shooting game built with Three.js for a Computer Graphics project. Move around a Minecraft-style gallery, aim down sights, and shoot paint onto the canvas to match the reference image using **Boundary Fill**, **Bresenham**, and **Midpoint** algorithms.

## Highlights
- Minecraft-inspired voxel gallery with procedural 16x16 PBR textures, lanterns, parkourable decorations with 3-axis AABB collision, and local Vietnamese-capable Minecraft pixel font (`fonts/Pixelcraft.otf`)
- 9-slot Minecraft Hotbar (`1`–`5` paint colors, `6` white eraser, `7` Bresenham Pen, `8` Level & Settings Written Book, `9` Field Guide & CG Theory Written Book) with 3D handheld items
- Smooth 3rd-person / 1st-person aiming (`Right Click` or `V`) and double-`ESC` Pause Menu toggle
- 3 Boundary Fill modes: Queue BFS (`Q`), Stack DFS (`E`), and Recursive (`R`) with real-time **Frontier Wave Glow** and parallel / interruptible region propagation
- 4 levels + Sandbox mode with a magnetic Bresenham pen (`7` or `B`)
- Bilingual VI/EN UI, built-in timer, and 3D Highscore board

## Quick Start

No `npm install` required. Clone and run:

```bash
git clone https://github.com/HuyLe5923/paintcraft-3d.git
cd paintcraft-3d
node server.mjs --open
```

On Windows, you can also double-click `start_game.bat`.
