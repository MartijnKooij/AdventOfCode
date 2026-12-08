---
name: aoc-day
description: Solve one Advent of Code day in this repo, from fetching the puzzle to an ELI5 explanation. Use when the user names a day or part to solve, says an answer was accepted or rejected, or asks for a visual of a day.
---

# Solve an Advent of Code day

The rules and commands are in `AGENTS.md`. This file is the order of work.

The day defaults to today's date and the year to the current year. One pass through steps 2 to 6
solves one part. The pass ends at the hand-over: Martijn sends the answer.

## 1. Find where we are

Run `node scripts/aoc.mjs prepare <day> [year]`. Its last line shows how many parts are solved.
Then read `<year>/src/dayXX/puzzle.md` and `<year>/src/dayXX/index.ts`.

- Part 1 not solved: work on part 1.
- Part 1 solved and `puzzle.md` shows one part: run `node scripts/aoc.mjs puzzle <day> [year]`,
  then work on part 2.
- The user reports a rejected answer: go to step 7.
- The user asks for a visual: go to "Visual, on request".

Done when you can say which part you work on, and the full puzzle text for that part is read.

## 2. Tests first

Copy every example from `puzzle.md` that has a known answer into the `tests` of the part, with
`expected` as a number (or a bigint). Set `onlyTests: true`. Run `node scripts/aoc.mjs run <day> [year]`.

No example with an answer for the part: write a small test by hand, and show its hand calculation
in the README walk-through (step 5).

Done when each example is in the file and the run shows each new test **red**: failed, not an
error. A small part is no exception: see red before you write the solution.

## 3. Solve the examples

First the **input survey**: a small throwaway script that counts what `input.txt` holds and the
example does not show. Line count, number sizes and ranges, distinct keys against lines (a key
defined twice), references to keys that are never defined, the shapes of the lines. Each difference
from the example is a trap: give it a small extra test.

Then write `parseInput` and the part. Pick the simplest approach that fits the survey. Run after
each change.

From about day 6 on, part 2 often keeps the rules of part 1 and turns one number up by a huge
factor: more steps or rounds, a bigger grid, a longer string, more items. That number is the
**scale knob**.

- Part 1: simple and brute force are fine. Find the scale knob, and make it a parameter when that
  costs nothing.
- Part 2: before you reuse part 1, estimate the work: the new knob value times the cost of one step.
  Above about 10^8 simple steps, find the better idea first (the list in step 4).

Done when every test of the part is **green**, part 1 stays green, and each survey difference has
a test.

## 4. Solve the real input

Set `onlyTests: false` and run. A run longer than about 10 seconds means the approach does not
scale: stop it, find the better idea (memoization, cycle detection, math, interval logic, a better search), and go
back to step 3.

Done when the result is plausible: a whole number, not `undefined` or `NaN`, not in the `attempts` the run prints,
and in line with any hint in `puzzle.md` or from the user ("too high").

## 5. Explain

Write the explanation (format below) under `## Notes` in `<year>/src/dayXX/README.md`, as
`### Part 1` or `### Part 2`. Replace the `...` placeholder the first time.

## 6. Hand over

Show Martijn, in this order:

1. The answer.
2. The test record: the new tests went red, then green.
3. The explanation from step 5.
4. Only when the puzzle hides a picture (a grid that changes, a search that spreads, a path, a
   shape that unfolds, a simulation over time): one line that names the picture and asks whether
   Martijn wants a visual. When `visual.html` already exists for the day, the question is whether to add
   the part 2 steps.
5. The send instruction: "Type `s` in `yarn start <day>` (start it in `<year>/` if it is not open)."

Then stop. Part 2 starts when Martijn says part 1 is accepted.

## 7. Rejected answer

The rejected value is now in `attempts`. Read `puzzle.md` again, line by line, for the rule you
missed: inclusive ranges, the exact question asked, wrapping, diagonals, overlap. Write a small extra
test for the suspect case, then go back to step 3.

## Visual, on request

A visual is an animated page that replays the solve, so Martijn can watch the idea from step 5
work. Build one only after Martijn says yes.

- Read [`VISUAL.md`](VISUAL.md) first: it sets the design bar. The page is designed, not just drawn.
- Copy [`visual-template.html`](visual-template.html) to `<year>/src/dayXX/visual.html` and fill its
  `DAY` block: plain JS, no packages. The page replays the solve as named steps, each with a
  one-line caption, and solves both inputs itself. Port the solution from `index.ts` with the same
  names, and compare intermediate counts with the run, not only the answers.
- `node scripts/aoc.mjs visual <day> [year]` fills in the real input to make `visual.temp.html`.
- For part 2, add the part 2 steps to the same page.

Done when `visual` prints `Answers: match` and `Console: no messages`, and you looked at each
screenshot it saved (real input, example, narrow): each shows what its caption says, and the page
meets the brief in `VISUAL.md`. Then show `open <year>/src/dayXX/visual.temp.html`.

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
