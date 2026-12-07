# 🎄 Advent of Code 2026 - day 7 🎄

## Info

Task description: [link](https://adventofcode.com/2026/day/7)

## Notes

### Part 1

**The story**: The Elves stop the train at the foot of a volcano. Something precious is buried there, but nobody brought a shovel. A backup shovel is hidden nearby, and one Elf keeps a note with directions in his hat. The note is full of directions to other things too, and we must find the shovel.

**The puzzle in one line**: each line places one named point on a map (a fixed spot, a step from another point, or the middle of two points); give the spot of `SHOVEL`.

**The idea**: a fill loop (also called fixed-point iteration: repeat a pass until a pass changes nothing). Each pass reads every rule. A rule fires when all the points it needs are already known. The loop stops when a full pass finds nothing new. The real note has traps: 191 names have 2 or 3 rules, and 307 names that rules point to have no rule at all. So "follow the rule for this name" is not safe. "Use any rule that can work" is.

**How the code does it**:

1. `parseInput` turns each line into a `Rule`: `at`, `offset` or `between`, with the name it places.
2. `apply` computes the point of one rule from the `known` map, or gives `undefined` when an input is still unknown.
3. `locateAll` runs passes over all rules until a pass adds nothing.
4. `part1` reads `SHOVEL` from `known` and prints it as `x,y`.

**Walk through the example**: pass 1 knows `A` (10606,13707), then `B` = `A` + (17,-161) = 10623,13546, then `E` and `F`, then `D` = middle of `E` and `B` = 10501,13717. Pass 2 finds `C` = `D` + (-91,+60) = 10410,13777, and in the same pass `SHOVEL` = middle of `F` and `C` = 10185,13797. Pass 3 finds nothing: `G` needs `H`, and `H` has no rule. The real input needs 10 passes and places 238 of its 613 names.

**The trap**: my first version stored one rule per name, so the last rule won. It gave the right answer by luck. An extra test, where the last `SHOVEL` rule points to a name without a rule, made it crash. The scale knob is the number of rules: one pass costs one look at each rule, and the number of passes is at most the length of the longest chain, so even 100 times more rules stays fast.

### Part 2

**The story**: the shovel is found, but nobody knows where the treasure is. The Elf only remembers that it lies under a giant `X`. The note has a location named `X`.

**What changed from part 1**: the fill loop cannot place `X`. Its chain ends at a name with no rule. Even when the rules also run backwards (if `Y` is `d` from `X` and `Y` is known, then `X = Y - d`), the loop places only 304 names, and `X` is not one of them. The part 1 approach did not survive.

**The puzzle in one line**: find the spot of `X`, using all the rules together.

**The idea**: every line is a linear equation, one for x and one for y. `A is at 3,4` says `A = (3,4)`. `B is +1,-2 from A` says `B - A = (1,-2)`. `C is between A and B` says `2C - A - B = 0`. Gaussian elimination (a method that solves many equations at once: use one equation to remove a name from all the others, then repeat) finds every name that has exactly one possible spot. Two rules can pin a point together, even when neither rule can do it alone.

**How the code does it**:

1. `toEquations` gives each name a column and turns each rule into one row of a matrix, with x and y as two extra columns.
2. `solveFor` runs Gauss-Jordan elimination: per column, pick the row with the largest value (partial pivoting, which keeps the rounding error small), scale it to 1, and remove that column from all other rows.
3. `X` has one answer when its row has no other name left in it. Then the x and y columns hold the spot.
4. `part2` prints that spot as `x,y`.

**Walk through the example**: the puzzle has no part 2 example, so I made one. `Z is at 10,10`, `Z is between P and Q` and `P is +4,+2 from Q`. No single rule knows `P` or `Q`. Together: `P + Q = 20,20` and `P - Q = 4,2`, so `P = 12,11` and `Q = 8,9`. Then `X is +1,+1 from P` gives `X = 13,12`. On the real note, all 811 equations are independent and none contradict each other. They fix 611 of the 920 names, and `X` is one of them.

**The trap**: the "giant X" sounds like a shape drawn by the points. The plot of the 611 points shows three clusters, not an X. Floating point numbers leave tiny noise such as 17537.000000000004, so the code rounds to 6 decimals.