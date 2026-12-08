# 🎄 Advent of Code 2026 - day 8 🎄

## Info

Task description: [link](https://adventofcode.com/2026/day/8)

## Notes

### Part 1

**The story**: a train station guards the way into an underground neutrino collector. The Elves no longer write the password down. They grow it from a short seed with a fixed recipe, and our input tells which slice of the grown string is the password.

**The puzzle in one line**: grow the seed with the recipe until it is long enough, then cut out the letters from `start` to `start + length - 1`.

**The idea**: plain simulation. Each step only adds letters at the end and never changes old letters. So you grow the string only as far as the password needs, then read the slice.

**How the code does it**:

1. `parseInput` reads the seed, the start and the length from the three lines.
2. `extend` keeps a string `word` and a counter `step`, starting at 1.
3. Each step takes `step` letters from position `step` (1-based), reverses them, and adds them to the end.
4. The loop stops as soon as `word` reaches the last password position.
5. `part1` returns `word.slice(start - 1, lastPosition)`. The minus one turns the 1-based start into a 0-based index.

**Walk through the example**: seed `abcde`, start 60, length 8. The last needed position is 60 + 8 - 1 = 67. After N steps the string has 5 + N(N+1)/2 letters. After 10 steps it has 60 letters (too short). After 11 steps it has 71 letters. Positions 60 to 67 of the 71-letter string give `dceacbed`.

**The trap**: the positions are 1-based, so `slice` needs `start - 1`. The scale knob is the password start. The string grows by N letters at step N, so it reaches a start P after about the square root of 2P steps, but it holds P letters in memory. A start of 1313 is nothing. A start like 10^15 needs a string of 10^15 letters, which no computer holds. Then you trace one letter back instead: find the step that wrote it, jump to the letter it copied, and repeat until you land in the seed.
### Part 2

**The story**: the password fails. The Elves forgot a new security rule: the start position moves up by 100,000,000,000,000 (10^14).

**What changed**: only the scale knob. The recipe stays the same, but the string must now reach position 10^14. That is about 14 million steps and 10^14 letters, roughly 100 terabytes. The part 1 approach does not survive.

**The puzzle in one line**: find 8 or 16 letters deep inside a string that is too big to build.

**The idea**: trace back, also called "follow the copy". Every letter after the seed is a copy of one earlier letter. So you do not build the string. You ask "who wrote this position?", jump to the letter it copied, and repeat until you land in the seed. Each jump goes from position P to roughly the square root of 2P, so the chain is very short.

**How the code does it**:

1. `lengthAfter(seedLength, step)` gives the string length after a step: seed length + step(step+1)/2 (the sum 1 + 2 + ... + step).
2. `letterAt` guesses the step that wrote `position` with `Math.sqrt(2 * (position - seed.length))`, then moves the guess up or down by one until the step fits.
3. `offset` is the place of the letter inside the block that step added (0 = first).
4. Because the block is reversed, offset 0 is a copy of the last letter of the source block. So the new position is `step + (step - 1 - offset)`.
5. `part2` adds 10^14 to the start and calls `letterAt` for each password position.

**Walk through the example**: take position 100000000000060 with seed `abcde`.

- Step 14142136 wrote it, at offset 1749874. It is a copy of position 26534397.
- That position comes from step 7285, so it is a copy of 12148.
- Then 12148 goes to 259, to 45, to 14, and to 5.
- Position 5 is in the seed: `e`. That is the first letter of `edebcaac`. Six jumps instead of 10^14 letters.

**The trap**: the reversal. Offset 0 copies the *last* letter of the source block, not the first. A check against the part 1 string for the first 200,000 positions shows zero differences. Also, 10^14 is below `Number.MAX_SAFE_INTEGER` (about 9 × 10^15), so plain numbers stay exact and no bigint is needed.
