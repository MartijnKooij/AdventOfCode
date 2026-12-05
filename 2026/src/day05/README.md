# 🎄 Advent of Code 2026 - day 5 🎄

## Info

Task description: [link](https://adventofcode.com/2026/day/5)

## Notes

### Part 1

**The story.** We walk into a big factory that makes magic smoke. In a side room, some Elves fight with a microwave that has strange buttons: append a digit, multiply, divide, swap digits, convert to octal, backspace. They want a list of every cook time they can get in three presses or fewer, so they stop calling us.

**The puzzle in one line.** Start at 0, try every way to press up to 3 buttons, and add up the distinct numbers you reach.

**The idea.** Breadth-first search (BFS): explore level by level. Level 0 is the start value, level 1 is every value one press away, and so on. A `Set` keeps each value once, so two paths to the same number count once.

**How the code does it.**

1. `parseInput` picks every `[...]` out of the line and drops the brackets.
2. `press` applies one button to one value. It uses `bigint` so a long chain of appends or multiplies cannot lose precision.
3. `reachable` keeps a `frontier` (the values found in the last level). For each press, it tries every button on every frontier value. New values go into `seen` and into the next frontier.
4. `part1` sums everything in `seen` after 3 levels.

**Walk through the example.** Buttons `[9] [*9] [/2] [1->9] [oct] [bksp]`. Level 1 from 0: only `[9]` makes something new, `9`. Level 2 from 9: `99`, `81`, `4`, `11` (octal of 9) and back to `0`. Level 3 grows this to 22 distinct numbers, from `0` up to `999`. Their sum is 4268.

**The trap.** If you keep the display as a string, two small rules bite: appending to `0` replaces it (so `[9]` gives `9`, not `09`), and a digit swap can make a leading zero (`12` with `[1->0]` is `02`, which is `2`). Parsing the string back with `BigInt` handles both.

The scale knob is the number of presses. The work grows as buttons to the power of presses, but only for new values: the `Set` cuts repeats, so the real cost is the number of distinct values times the number of buttons.

### Part 2

**The story.** The Elves sometimes wait a long time for their code to compile, so now they can press as many buttons as they like. But the screen has room for only 4 digits. A button that would make a 5-digit number does nothing.

**The puzzle in one line.** Start at 0, press any buttons any number of times, and add up every different number that the 4-digit screen can show.

**What changed.** The press limit went from 3 to "no limit". That sounds like the scale knob turned to infinity, but the screen limit saves us: only 10,000 values (0 to 9999) can exist. The part 1 BFS survives with two changes.

**The idea.** BFS on a closed set of states. A state is a value on the screen. Because the `Set` never adds a value twice, the frontier gets empty after a finite number of levels. At that point, `seen` holds every reachable value.

**How the code does it.**

1. `reachable` gets a `maxValue`. A result above it is skipped, which is the same as "the button does nothing" (the value stays, and that value is already in `seen`).
2. The loop now also stops when the `frontier` is empty, so `presses = Infinity` is safe.
3. `part2` calls `reachable(buttons, Infinity, 9999n)` and sums `seen`.

**Walk through the example.** With `[9] [*9] [/2] [1->9] [oct] [bksp]`, the 3-press list from part 1 (22 numbers) keeps growing. For example, `999` with `[9]` would give `9999`, and `9999` with `[9]` would give 5 digits, so it stays. When no press makes a new number, the sum is 35332647.

**The trap.** A search with a press count (all paths of length n) grows as buttons to the power of n and never ends. The work only stays small because we count states, not paths: at most 10,000 values times 9 buttons, about 90,000 presses.
