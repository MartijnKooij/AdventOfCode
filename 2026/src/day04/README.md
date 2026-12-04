# 🎄 Advent of Code 2026 - day 4 🎄

## Info

Task description: [link](https://adventofcode.com/2026/day/4)

## Notes

### Part 1

**The story**: The train stops at a harbour full of shipping containers. Bad weather damaged the barcodes, and some colors are unreadable. We must reprint every barcode on a printer that charges per instruction. The printer repeats its instructions until the barcode has the right length.

**The puzzle in one line**: for each barcode, find the shortest pattern that repeats into the barcode, where `?` matches any color, and add up the pattern lengths.

**The idea**: find the smallest period. A period `p` means position `i` gets the same color as position `i % p` (the remainder after you divide by `p`). So a period works when, inside each remainder group, all known colors are the same. The `?` places do not care.

**How the code does it**:

1. `parseInput` splits the input into one barcode per line.
2. `shortestInstructions` tries `period = 1, 2, 3, ...` and returns the first one that fits. The full length always fits.
3. `fitsPeriod` walks over the barcode. It skips `?`. It stores the first known color per slot `i % period` in `colors`. A different color in the same slot means the period does not fit.
4. `part1` adds the periods of all barcodes.

**Walk through the example**: `o??v???y` has known colors at 0 (`o`), 3 (`v`) and 7 (`y`).

- Period 1, 2, 3: `o` and `v` (or `v` and `y`) land in the same slot. No fit.
- Period 4: 3 and 7 both land in slot 3, but `v` is not `y`. No fit.
- Period 5: slots 0, 3 and 2. No clash, so the answer is 5.

`???` has no known colors, so period 1 already fits.

**The trap**: do not look for repeats in the readable text only. The `?` places match anything, so you must compare per slot. The barcodes are at most 8 long, so trying every period is instant.
### Part 2

**The story**: The Elves misread their own list. It is not many barcodes, it is one long barcode with stray line breaks in it.

**The puzzle in one line**: join all lines into one barcode and find its shortest repeating pattern.

**What changed from part 1**: only the input shape. The question is the same, so `shortestInstructions` from part 1 survives unchanged. The new risk is size: the barcode is now 20000 characters instead of 8.

**The idea**: the same smallest-period search. Trying every period could cost 20000 × 20000 steps in theory. In practice, a wrong period hits a color clash after a few characters, and `fitsPeriod` stops at the first clash (an early exit). So each wrong period is cheap.

**How the code does it**:

1. `parseInput` gives the lines, and `part2` glues them together with `join('')`.
2. `shortestInstructions` tries `period = 1, 2, 3, ...` as in part 1.
3. `fitsPeriod` returns `false` at the first clash, so most periods take only a few steps.

**Walk through the example**: the joined barcode is 70 characters long.

- Period 4: positions 2 (`o`) and 6 (`g`) share slot 2. No fit.
- Period 15: positions 14 (`r`) and 29 (`v`) share slot 14. No fit.
- Period 16: no slot gets two different colors, so the answer is 16.

Every wrong period clashes before position 30, far before the end of the barcode.

**The trap**: do not keep the part 1 line-by-line answer and add things up. The line breaks are noise, so a pattern can run across them. On the real input the whole search takes about 6 ms.
