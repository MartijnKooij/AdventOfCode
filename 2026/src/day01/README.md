# 🎄 Advent of Code 2026 - day 1 🎄

## Info

Task description: [link](https://adventofcode.com/2026/day/1)

## Notes

### Part 1

**The puzzle in one line**: find the 3 IDs that show up most often in the list, and multiply them.

**The idea**: a *frequency count* (also called a tally: you keep one counter per value and add 1 each time you see it). After the count, sort the values by their counter, biggest first, and take the top 3.

**How the code does it**:

1. `parseInput` splits the text into lines and turns each line into a number.
2. `countIds` walks over the IDs and keeps a `Map` from ID to count, then returns `[id, count]` pairs.
3. `part1` sorts the pairs by count, high to low, and keeps the first 3.
4. `multiplyIds` multiplies the IDs of those 3 pairs into `answer`.

**Walk through the example**: the counts are 57 → 6, 43 → 5, 76 → 4, 78 → 3, 45 → 2, 55 → 1. The top 3 are 57, 43 and 76. 57 × 43 × 76 = 186276.

**The trap**: multiply the IDs, not the counts. Also watch for a tie at place 3: then "the three most common" is not clear. The real input has no tie there (counts 7, 6, 6, then 5), so a plain sort is safe.

### Part 2

**What changed**: we now want the 3 *least* common IDs. The part 1 approach survives as it is. Only the sort direction flips, so the count and the multiply moved into the shared helpers `countIds` and `multiplyIds`.

**The puzzle in one line**: find the 3 IDs that show up least often, and multiply them.

**The idea**: the same frequency count as part 1, but sort from low to high (ascending) and take the first 3.

**How the code does it**:

1. `parseInput` turns the lines into numbers.
2. `countIds` builds the `[id, count]` pairs.
3. `part2` sorts them with `a[1] - b[1]`, so the smallest count comes first, and keeps 3.
4. `multiplyIds` multiplies their IDs.

**Walk through the example**: the lowest counts are 55 → 1, 45 → 2 and 78 → 3. 55 × 45 × 78 = 193050.

**The trap**: a tie at place 3 again. In the real input the 3 lowest counts are 1, 1 and 2, and the next one is 3, so the answer is clear.
