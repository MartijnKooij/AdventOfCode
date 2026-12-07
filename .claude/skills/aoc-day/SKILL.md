---
name: aoc-day
description: Solve one Advent of Code day in this repo, from fetching the puzzle to an ELI5 explanation. Use when the user names a day or part to solve, or says an answer was accepted or rejected.
---

# Solve an Advent of Code day

The rules and commands are in `AGENTS.md`. This file is the order of work.

The day defaults to today's date and the year to the current year. One pass through steps 2 to 7
solves one part. The pass ends at the hand-over: Martijn sends the answer.

## 1. Find where we are

Run `node scripts/aoc.mjs prepare <day> [year]`. Its last line shows how many parts are solved.
Then read `<year>/src/dayXX/puzzle.md` and `<year>/src/dayXX/index.ts`.

- Part 1 not solved: work on part 1.
- Part 1 solved and `puzzle.md` shows one part: run `node scripts/aoc.mjs puzzle <day> [year]`,
  then work on part 2.
- The user reports a rejected answer: go to step 8.

Done when you can say which part you work on, and the full puzzle text for that part is read.

## 2. Tests first

Copy every example from `puzzle.md` that has a known answer into the `tests` of the part, with
`expected` as a number (or a bigint). Set `onlyTests: true`. Run `node scripts/aoc.mjs run <day> [year]`.

Done when each example is in the file and the run shows each new test **red**: failed, not an
error. A small part is no exception: see red before you write the solution.

## 3. Solve the examples

Write `parseInput` and the part. Pick the simplest approach that fits the size of the real input
(look at `input.txt`: line count, number sizes). Run after each change.

From about day 6 on, part 2 often keeps the rules of part 1 and turns one number up by a huge
factor: more steps or rounds, a bigger grid, a longer string, more items. That number is the
**scale knob**.

- Part 1: simple and brute force are fine. Find the scale knob, and make it a parameter when that
  costs nothing.
- Part 2: before you reuse part 1, estimate the work: the new knob value times the cost of one step.
  Above about 10^8 simple steps, find the better idea first (the list in step 4).

Done when every test of the part is **green** and part 1 stays green.

## 4. Solve the real input

Set `onlyTests: false` and run. A run longer than about 10 seconds means the approach does not
scale: stop it, find the better idea (memoization, cycle detection, math, interval logic, a better search), and go
back to step 3.

Done when the result is plausible: a whole number, not `undefined` or `NaN`, not in the `attempts` the run prints,
and in line with any hint in `puzzle.md` or from the user ("too high").

## 5. Explain

Write the explanation (format below) under `## Notes` in `<year>/src/dayXX/README.md`, as
`### Part 1` or `### Part 2`. Replace the `...` placeholder the first time.

## 6. Visual

Some puzzles hide a picture: a grid that changes, a search that spreads, a path, a shape that
unfolds, a simulation over time. For those, build an animated **visual** of the solve, so Martijn
can watch the idea from step 5 work. A puzzle of pure arithmetic or parsing has no picture: say so
in one line at the hand-over.

- Read [`VISUAL.md`](VISUAL.md) first: it sets the design bar. The page is designed, not just drawn.
- Write `<year>/src/dayXX/visual.html`: one self-contained page (canvas, plain JS, no packages; a
  Google Font with a fallback is the only network use). It replays the solve as named steps, each
  with a one-line caption, and has play/pause, previous/next, a speed control and a switch between
  the example and the real input. The link `#<step>` (or `#example<step>`) opens a step paused at
  its end.
- The page gets the real input from the literal `'__AOC_INPUT__'`, which
  `node scripts/aoc.mjs visual <day> [year]` fills in to make `visual.temp.html`.
- The page solves both inputs itself and writes `example: part1=… part2=…; real: …` into
  `<output id="answers">`, with the number of steps in `data-steps`.
- In the part 2 pass, add the part 2 steps to the same page.

Done when `visual` prints page answers equal to the run results and `Console: no messages`, and you
looked at each `visual-<step>.temp.png` it saved: each shows what its caption says, and the page
meets the brief in `VISUAL.md`.

## 7. Hand over

Show Martijn, in this order:

1. The answer.
2. The test record: the new tests went red, then green.
3. The explanation from step 5.
4. The visual, when there is one: `open <year>/src/dayXX/visual.temp.html`.
5. The send instruction: "Type `s` in `yarn start <day>` (start it in `<year>/` if it is not open)."

Then stop. Part 2 starts when Martijn says part 1 is accepted.

## 8. Rejected answer

The rejected value is now in `attempts`. Read `puzzle.md` again, line by line, for the rule you
missed: inclusive ranges, the exact question asked, wrapping, diagonals, overlap. Write a small extra
test for the suspect case, then go back to step 3.

## Explanation format

Martijn wants to learn from each puzzle. Write it ELI5: plain words, short sentences, and every
technical term gets a one-line meaning the first time. Short enough to read in full (150 to 300
words), concrete enough to teach the trick.

- **The story**: 2 to 4 sentences that retell the puzzle story in your own words: where we are,
  who needs help, what goes wrong, and the question they ask. The README is committed, so retell
  and keep quotes from `puzzle.md` out.
- **The puzzle in one line**: what we compute.
- **The idea**: the insight that makes it work, with the name of the technique (for example
  "interval merging: sort the ranges, then glue each one to the previous one when they overlap").
- **How the code does it**: 3 to 6 numbered steps that name the functions and data structures.
- **Walk through the example**: run the idea on the small example with the real numbers.
- **The trap** (when there is one): the brute force that is too slow, the off-by-one, the overflow.
  In part 1, also name the scale knob and how the work grows when part 2 turns it up.

For part 2, the story tells only the twist the Elves add. Then start with what changed from part 1 and why the part 1 approach did or did not survive.
