# 🎄 Advent of Code 2026 - day 11 🎄

## Info

Task description: [link](https://adventofcode.com/2026/day/11)

## Notes

### Part 1

**The story**: We stop at a huge warehouse to pick up the North Pole's printed copy of pi. A
chain of small accidents ended with coffee on the one computer that runs the stock software. We
still have the program, but nothing to run it on. We know the item number of pi (2026), and we
need its storage location.

**The puzzle in one line**: start a counter at 2026, run 171 tiny instructions in order, and
report the final value.

**The idea**: this is a small **interpreter** (a program that reads instructions and does them one
by one). The machine has one **register** (one memory box), called `acc`. There are only two
actions: add a number, or replace `acc` with "number minus `acc`". Some lines have a guard
(`if acc < Y` or `if acc > Y`): when the guard is false, the line does nothing.

**How the code does it**:

1. `parseInput` reads each line with one regular expression into an `Instruction`: `subtract`
   (which action), `value`, and an optional `condition` with its `limit`.
2. `runProgram(program, start)` sets `acc = start` and walks the list once.
3. For each line it checks the guard, and skips the line when the guard is false.
4. Otherwise it does `acc + value` or `value - acc`.
5. `part1` calls `runProgram(program, 2026)`.

**Walk through the example** (start 2026):

- `+48 if < 460`: 2026 is not below 460, skip.
- `1538 - acc`: 1538 - 2026 = -488.
- `+513`: -488 + 513 = 25.
- `3937 - acc`: 3912. Then `4773 - acc if > 2385`: 861.
- `4765 - acc if < 2382`: 3904. The next two guards are false.
- `-359`: 3904 - 359 = **3545**.

**The trap**: the input uses negative constants and negative guard limits, which the example does
not show. A second test covers them. The numbers reach about 1.5 × 10^14. That is still below
`Number.MAX_SAFE_INTEGER` (about 9 × 10^15), so a plain `number` is exact and BigInt is not needed.

The **scale knob** is the start value: here one item number. If part 2 asks for many items, or
asks which item ends at a given location, one run per item is too slow. Each line moves `acc` with
a slope of +1 or -1, so the whole program is a piecewise straight line. Ranges of start values
can then go through the program as intervals, split at each guard.
### Part 2

**The story**: At that location we find only the manual. It says the program works the other way
round: you give it a location, and it gives back the item stored there. Pi is spread over many
locations, and we must find all of them.

**The puzzle in one line**: count every integer start value (also negative ones) that ends at 2026.

**What changed**: part 1 ran one start value. Now the scale knob is "every integer", so we cannot
try them one by one. Two ideas failed first:

- Forward intervals that keep each path apart: the list of pieces doubled at almost every guard and
  ran out of memory.
- Backward from 2026, one value at a time: the set passed 16.7 million values (the `Set` limit),
  because the answer is about 1.7 × 10^14.

**The idea**: count with ranges. Keep a **piecewise constant function** (a list of ranges, each with
one number): "how many start values reach this `acc` so far". At the start it is 1 for every
integer. Each line cuts ranges at the guard limit, moves the part that passes, and adds up counts
where parts land on top of each other. This is the same as a **difference array** (write +count where
a range starts and -count after it ends, then take a running sum).

**How the code does it**:

1. `part2` starts with one `Range`: `-Infinity` to `Infinity`, count `1n`.
2. `applyLine` splits each range into a `fail` part (stays) and a `pass` part. The pass part shifts
   (`acc + v`) or mirrors (`v - acc`, so `lo` and `hi` swap).
3. It writes the changes into a `Map`, sorts the points, and takes a running sum.
4. It joins next ranges with the same count, and drops count 0. This keeps the list below 120 ranges.
5. At the end, the count of the range that holds 2026 is the answer.

**Walk through the example**:

- `+48 if acc < 460`: values 460..507 come from starts 460..507 (guard false) and from 412..459
  (guard true). The list is `..459 ×1`, `460..507 ×2`, `508.. ×1`.
- Each folding line (a mirror with a guard) doubles some counts: ×4, ×8, ×16.
- After the last line, the range `2026..2026` has count **40**.

**The trap**: the counts can get very large, so the code adds them as `bigint`. The answer fits in a
`number`, so `part2` returns a `number`. A check: for target 9104620 (the part 1 answer), the range
count and the slow backward search both give 143636.
