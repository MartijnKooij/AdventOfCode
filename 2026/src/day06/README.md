# 🎄 Advent of Code 2026 - day 6 🎄

## Info

Task description: [link](https://adventofcode.com/2026/day/6)

## Notes

### Part 1

**The story**: The storm is so thick that we almost walk into the control tower of an airfield. With no planes flying, the staff install new runway lights: a big square grid where each light has wires to its neighbours left, right, up and down. The lights are a tangled mess, and the only help is a manual that lists which light connects to which. The Elves want to know which light sits in the exact middle.

**The puzzle in one line**: rebuild the grid from the wire list and give the ID of the centre light.

**The idea**: we never rebuild the picture. We only measure distances. A corner is the only light with 2 wires. In a square grid of side `n`, the centre is the one light that is `n - 1` steps away from **all four** corners. To measure steps we use BFS (breadth-first search: walk out from a start light one ring at a time, so the first time you reach a light is the shortest way to it).

**How the code does it**:

1. `parseInput` builds a `Map` from each light to a `Set` of its neighbours. It adds every wire in both directions.
2. `part1` finds the corners: the lights with exactly 2 neighbours.
3. `distancesFrom` runs a BFS from each corner and returns a `Map` of light to step count.
4. The side is `Math.sqrt(number of lights)`, so `halfway = side - 1`.
5. The answer is the light whose distance to every corner equals `halfway`.

**Walk through the example**: 9 lights, so the side is 3 and `halfway` is 2. The corners are 4, 2, 3 and 7 (2 wires each). Light 6 is 2 steps from each of them (for example 4 to 9 to 6, and 7 to 8 to 6). No other light is 2 steps from all four, so the answer is 6.

**The trap**: trying to place every light on x,y coordinates. That works, but you must pick an orientation and handle mirrored layouts. Distances to the corners do not care how the grid is turned or flipped. The scale knob is the grid size: one BFS costs about the number of wires, so 4 BFS runs stay cheap even for a much bigger grid.

### Part 2

**The story**: The Elves lay the grid out flat, with all wires the same length. But they do not know which way round it goes. The manual fixes this: put lights 1, 2 and 3 at three given spots, and the grid can only face one way. They ask where light 2026 ends up.

**The puzzle in one line**: give every light a grid spot, find the turn or flip that puts lights 1, 2 and 3 on their spots, and apply it to light 2026.

**What changed from part 1**: part 1 only needed distances to the corners, which do not care how the grid faces. Part 2 needs real positions. The corner BFS from part 1 survives: two corners are enough to place every light.

**The idea**: two tricks.

- **Coordinates from two distances**: put corner A at `0,0` and a neighbour corner B (one side away, so `n - 1` steps) at `n-1,0`. A light at `x,y` is `a = x + y` steps from A and `b = (n-1-x) + y` steps from B. So `x = (a - b + n - 1) / 2` and `y = a - x`.
- **A linear map** (a 2 by 2 table of numbers that turns a step on the grid into a step in the world): the steps from light 1 to light 2 and from light 1 to light 3 are known in both worlds. Two known pairs are enough to solve the 4 numbers of the table.

**How the code does it**:

1. `gridPositions` runs `distancesFrom` from corner A and from a neighbour corner B, and turns the two distances into `x,y` per light.
2. `part2` picks the example or real anchors from the grid size (9 lights means the example).
3. It builds the steps `u` (1 to 2) and `v` (1 to 3) on the grid, and `bigU`, `bigV` in the world.
4. It solves the table `m` with the 2 by 2 inverse (divide by `det`).
5. It moves light 2026 the same way: anchor of light 1, plus `m` times its grid step from light 1.

**Walk through the example**: the code places light 1 at `1,2`, 2 at `2,0`, 3 at `0,2`. The table comes out as "x becomes minus x, y becomes minus y" (a half turn). Light 7 sits at `0,0`, one step left and two steps up from light 1. After the half turn that is one right and two down: `11+1, 20+2` = `12,22`.

**The trap**: guessing among the 8 turns and flips by hand. The 2 by 2 solve finds it in one go. It would also catch a spacing other than 1 (the table numbers would be 2 or 3 instead of 1). For the real input they are 0 and -1, a flip over a diagonal.
