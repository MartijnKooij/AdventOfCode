# 🎄 Advent of Code 2026 - day 2 🎄

## Info

Task description: [link](https://adventofcode.com/2026/day/2)

## Notes

### Part 1

**The story**: the train stops at a farm that catches thunder from storms. Away from the noisy crates, you meet Elves who work on a farming robot. The robot drives along a long line of colored waypoints and does garden work on the way. The Elves want to know how far its program takes it.

**The puzzle in one line**: add up how far a robot walks on the endless color line `roygbv` when it jumps to the next waypoint of each color in the program.

**The idea**: you do not need the long line at all. Give each color a number (`r`=0, `o`=1, ... `v`=5). The distance from color `a` to the next color `b` is "how many steps forward on a clock with 6 hours". That is **modular arithmetic**: counting that wraps around, like a clock. The formula is `((b - a + 5) % 6) + 1`. It gives a number from 1 to 6, so the same color gives 6, not 0.

**How the code does it**:

1. `parseInput` turns each letter into its index in `'roygbv'`.
2. `part1` starts at `position = 0` (red).
3. For each target color it adds the clock distance to `distance`.
4. It sets `position` to the target and goes on.

**Walk through the example** `obbvb`, start at r (0):

- o (1): `(1 - 0 + 5) % 6 + 1` = 1
- b (4): `(4 - 1 + 5) % 6 + 1` = 3
- b (4): `(0 + 5) % 6 + 1` = 6
- v (5): 1
- b (4): `(-1 + 5) % 6 + 1` = 5

Total 1 + 3 + 6 + 1 + 5 = 16.

**The trap**: the same color twice must be 6 steps, not 0. The `+ 5` then `+ 1` shift handles that. The `+ 5` also keeps the number positive before `%`, because in JavaScript `-1 % 6` is `-1`, not `5`.

### Part 2

**The story**: the program is too short, and the Elves cannot type new letters because their keyboard is broken. So they shuffle the letters they already have, and they know a trick: always give the robot the move that takes it furthest.

**What changed**: we still walk on the same 6-color clock, but now we pick the order of the letters. Part 1's distance formula survives. The new part is the choice at each move.

**The idea**: a **greedy algorithm**, which means: at every step, take the best choice right now and never look back. The puzzle tells us this rule, so we do not have to prove it. The furthest move from your color is the same color (6), then the color just behind you (5), then the one behind that (4), and so on.

**How the code does it**:

1. `parseInput` turns letters into numbers 0 to 5, like in part 1.
2. `part2` counts how many of each color the program has, in `counts`.
3. For each move, it tries `step` 6, 5, 4 ... 1. The target is `(position + step) % 6`.
4. The first target with `counts[target] > 0` wins. The code uses one of that color, adds `step` and moves there.

**Walk through the example** `rybryb` (2 r, 2 y, 2 b), start at r:

- At r: r is left, +6. Again r, +6. Now r is gone.
- At r: v (5) none, b (4) yes, +4.
- At b: b, +6. Now b is gone.
- At b: g (5) none, y (4) yes, +4. Then y, +6.

Total 6 + 6 + 4 + 6 + 4 + 6 = 32.

**The trap**: trying every order of the letters. A program of 1000 letters has far too many orders. With only counts per color, each move checks at most 6 colors.
