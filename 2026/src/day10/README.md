# 🎄 Advent of Code 2026 - day 10 🎄

## Info

Task description: [link](https://adventofcode.com/2026/day/10)

## Notes

### Part 1

**The story.** Our train stops at a frozen lake where robots dig up time crystals. Each group of
robots works in a region full of small mazes. Before the digging can go on safely, every robot
must stand in a shelter at the same time. The Elves want the smallest number of move commands per
region, and then all those numbers multiplied together.

**The puzzle in one line.** Per region, add up how far each robot walks to a shelter; multiply the
region totals.

**The idea.** It looks like a hard multi-robot puzzle (robots may not share a tile), but the map
makes it easy. Walls cut each region into closed mini-mazes, and each mini-maze holds exactly one
robot and one shelter. So robots never meet, and the best total is just the sum of each robot's own
shortest path. A shortest path in a grid comes from **breadth-first search (BFS)**: explore the
maze in rings, first all tiles 1 step away, then all tiles 2 steps away, and so on. The first ring
that holds a shelter gives the distance.

**How the code does it.**

1. `parseInput` splits the input on blank lines and makes one `AocMap` per region.
2. `fewestInstructions` scans a region for each `@` and adds up `stepsToShelter`.
3. `stepsToShelter` runs the BFS ring by ring (`frontier` and `next`), with a `Set` of seen tiles.
4. `part1` multiplies the region totals.

**Walk through the example.** In the first region the three robots need 8, 8 and 12 steps:
8 + 8 + 12 = 28. The other regions give 36 and 48. The answer is 28 * 36 * 48 = 48384.

**The trap.** The input survey is the trick: it checks that every closed area holds one robot and
one shelter, and that the mazes have no loops. Without that check you might build a search over the
positions of all robots together, which grows very fast. The scale knob is how many robots share
one connected maze. Today that is 1. If part 2 opens the walls between mini-mazes, robots can block
each other, and we need a search over the combined robot state instead of separate BFS runs.
