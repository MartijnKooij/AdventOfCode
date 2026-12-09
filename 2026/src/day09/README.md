# 🎄 Advent of Code 2026 - day 9 🎄

## Info

Task description: [link](https://adventofcode.com/2026/day/9)

## Notes

### Part 1

**The story**: The Elves want ice cream, but the soft serve machine is broken. Most wire pieces on its circuit board are damaged. We work out their shapes so the shop can print a new board.

**The puzzle in one line**: fill in every damaged tile whose shape is certain, then add up the print time of all wire tiles.

**The idea**: constraint propagation (keep using simple rules until no rule finds anything new). Each wire links in exactly 2 directions, a link goes both ways, and no link goes into a wall or off the board. When only 1 of the 6 shapes fits a damaged tile, it is solved, and that helps its neighbours.

**How the code does it**:

1. `parseInput` makes a grid of characters.
2. `fits` checks 1 shape against the 4 neighbours: edge or wall means no link, a known wire must link back, a damaged tile allows both.
3. `deduce` gives each damaged tile with exactly 1 fitting shape that shape, and scans again until nothing changes.
4. `part1` adds `PRINT_TIME[shape] * (1 + y + 1000 * x)` for every wire tile.

**Walk through the example**: in the first example, the top left tile has edges above and left, so only `F` fits. The tile left of the top wall gets `7`. The tile between them sees 2 links coming in: `-`. In the small `F-7` board, all 8 tiles are known: 5 + 3003 + 14007 + 4 + 4004 + 33 + 3009 + 26039 = 50104.

**The trap**: "as many as you can" sounds like "all that is logically certain". A full search (max flow) finds more tiles: 2080566 on the third example, not 1853455. The puzzle wants only the neighbour rule. The scale knob is the board size; this method stays fast for big boards.

### Part 2

**The story**: the machine only works when all wires form one big closed loop. Now every damaged tile needs a shape.

**What changed**: the part 1 neighbour rule leaves tiles open. The new rule (one loop, no small loops) fixes every tile.

**The puzzle in one line**: find the single loop through all non-wall tiles, then add up the print time.

**The idea**: think in links, not shapes. A link joins 2 neighbouring tiles and is unknown, on or off. Each tile needs exactly 2 links on (each pair of sides is one of the 6 shapes). Three rules propagate:

- A tile with 2 links on turns its other links off.
- A tile with exactly 2 possible links turns both on.
- Loop rule: the link between the two ends of one path piece goes off, except the very last link.

**How the code does it**:

1. `solveLoop` numbers the links, stores `linksOf` and `cellsOf`, and sets the links of known wires.
2. `setLink` keeps `ends`: for each path end, the tile at the other end. After a join it turns off the link between the new ends.
3. `propagate` takes changed tiles from a queue and applies the tile rules.
4. The on links give each tile its shape, and `printTime` adds the times.

**Walk through the example**: in the first example, part 1 found the piece `L`, `F`, `-`, `7` in the top left. Its ends (right of the `L`, below the `7`) are neighbours, and their link would close a loop of 6 tiles: off. The tile right of the `L` then has only its south link left: it becomes a `7`.

**The trap**: it looks like a search with guesses and backtracking. A test search made 0 guesses on every input: the 3 rules solve the board alone. Test 2 is my own: the small `F-7` board is already one loop, so it stays 50104.
