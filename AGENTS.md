# Advent of Code

Martijn's Advent of Code solutions. One folder per year. Each year from 2022 on is its own
[aocrunner](https://github.com/caderek/aocrunner) project in TypeScript, with its own `package.json`,
`.env` and `.aocrunner.json`. Work happens in the current year only; older years are history.

**Daily work**: to solve a day, follow [`.claude/skills/aoc-day/SKILL.md`](.claude/skills/aoc-day/SKILL.md).

## Who does what

- The agent prepares the day, writes tests and the solution, runs it, and explains it.
- Martijn reviews, sends every answer (types `s` in `yarn start <day>`) and makes every commit.
  The agent's work ends at "answer ready, here is the explanation".
- `input.txt`, `puzzle.md` and `.env` stay local (gitignored). Advent of Code asks people not to
  republish puzzle text or inputs. The session key in `.env` never appears in output.
- Fetch from adventofcode.com only through `scripts/aoc.mjs`, once per need. No polling loops.

## Running a day

`yarn start <day>` is interactive and belongs to Martijn. The agent uses the script from the repo root:

```
node scripts/aoc.mjs prepare <day> [year]   # src/dayXX from the template, input.txt, puzzle.md
node scripts/aoc.mjs puzzle <day> [year]    # fetch puzzle.md again, part 2 appears after part 1 is accepted
node scripts/aoc.mjs run <day> [year]       # build with esbuild and run once
```

- With `onlyTests: true` the run checks the tests only.
- With `onlyTests: false` the run also solves the real input and writes the result to
  `<year>/.aocrunner.json`. That stored result is what Martijn's `s` sends.
- `.aocrunner.json` → `days[day - 1].part1 / part2`: `solved`, `result`, and `attempts` (answers
  that adventofcode.com already rejected). A result that is in `attempts` is wrong.
- Ignore `yarn:1: command not found: _ado_npm_token_refresh`, it comes from Martijn's shell profile.

## Code conventions

Match the shape of `<year>/src/template/index.ts`: `parseInput`, `part1`, `part2`, then `run({...})`.

- **Tests** come from the examples in `puzzle.md`. aocrunner compares with `===`, so `expected` has the
  same type as the return value: a number (`expected: 3`), or a bigint (`expected: 123n`) when the
  answer can pass `Number.MAX_SAFE_INTEGER`.
- **Example constants**: when the example uses other sizes than the real input (a 7x7 grid against
  71x71, 10 steps against 1000), derive the value from the input (for example from the row count),
  because a test only passes `input` to the solution.
- **Part 2** may start as a copy of part 1 (`walk` and `walk2`). Part 1 keeps passing.
- **Helpers** live in `<year>/src/utils`: `AocMap` (grid with `get`, `tryGet`, `getSurrounding`,
  `find`, `toString`), `Point`, `manhattanDistance`, `LinkedList`. Extend a helper there when two days
  need it. Imports use the `.js` extension: `import { AocMap } from '../utils/map.js';`.
- **Style**: 2 spaces, single quotes, semicolons, plain loops, `Set` and `Map` with keys like
  `` `${x},${y}` ``, readable names (`answer`, `freshIngredients`). Leave `yarn format` alone: the
  prettier configs differ per year and a run reformats old code.
- **Comments** explain why, in one line, only where the code cannot say it. The explanation of the
  solution goes in the day `README.md`, not in the code.
- **Dependencies**: Yarn Plug'n'Play, Node built-ins first. Ask before a new package (2024 used `tinyqueue`
  for a priority queue).
- **Debug output**: `console.log` is fine on the examples. Remove it or comment it out before the
  real input run, so the answer stays visible.
