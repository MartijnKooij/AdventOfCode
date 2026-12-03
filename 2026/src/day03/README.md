# 🎄 Advent of Code 2026 - day 3 🎄

## Info

Task description: [link](https://adventofcode.com/2026/day/3)

## Notes

### Part 1

**The story**: the train stops in a big forest full of mist. The Elves want to collect the smell of rain on dry ground, and the best smell comes from a wild forest. They forgot if people planted this part. Planted trees often stand in neat patterns, so they give you a map and ask you to count the squares.

**The puzzle in one line**: count how many times four trees stand on the four corners of a square with straight (not tilted) sides.

**The idea**: a straight square is fixed by two things: its top-left corner and its size. So try every tree as the top-left corner, with every size that fits. This is **brute force**: try all options and count the good ones. Each square has only one top-left corner, so we count it exactly once.

**How the code does it**:

1. `parseInput` puts the map in an `AocMap` grid.
2. `part1` visits every position and skips it when there is no tree.
3. For each tree, `size` grows from 1 until the square falls off the map.
4. If the other three corners are trees too, `squares` goes up by 1.

**Walk through the example**:

```
#...#
.....
..#.#
.....
#.#.#
```

- Tree (0,0): sizes 1, 2 and 3 have ground at the top-right corner. Size 4 has trees at (4,0), (0,4) and (4,4). That is square 1.
- Tree (2,2): size 1 fails. Size 2 has trees at (4,2), (2,4) and (4,4). That is square 2.
- The other trees are on the right or bottom edge, so no square fits.

Total 2.

**The trap**: `size` is the distance between two corners, not the number of positions on a side. The smallest square is 2 x 2 positions, so `size` starts at 1. With 0, every tree counts as a square. Only the corners matter: trees inside or on the sides change nothing.

### Part 2

**The story**: an Elf remembers that the planting rules never said that the squares must be straight. People may have planted them at an angle. So you count again, and now tilted squares count too.

**What changed**: a size is not enough to describe a tilted square. The brute force of part 1 survives, but each square now needs a direction too.

**The idea**: describe one side as a **vector**, which means a step: `dx` to the right and `dy` down. To get the next side of a square, turn the step by 90 degrees. On a grid that is easy: `(dx, dy)` becomes `(-dy, dx)`. So one tree and one step give all four corners, with whole numbers only.

**How the code does it**:

1. `part2` visits every tree `(x, y)`, like part 1.
2. It tries every step with `dx` from 1 and `dy` from 0. The loop limits keep all corners on the map.
3. It checks the other three corners: `(x + dx, y + dy)`, `(x - dy, y + dx)` and `(x + dx - dy, y + dy + dx)`.
4. If all three are trees, `squares` goes up by 1.

**Walk through the example**:

```
.#...
....#
.....
#....
...#.
```

Start at tree (1,0) with the step (3,1):

- Add the step: (4,1), a tree.
- Turn the step to (-1,3) and add it to the start: (0,3), a tree.
- Add both steps: (3,4), a tree.

That is the one square. With `dy` = 0 you get the straight squares of part 1.

**The trap**: counting a square four times, once from each corner. If you walk around a square clockwise, the four sides point in four directions, each a quarter turn apart. Only one of them goes right (`dx` at least 1) and not up (`dy` at least 0). So these limits find each square exactly once.
