# Contributing

This is a personal repo. This guide is for future me and for the AI agent. The agent rules are in
[`AGENTS.md`](AGENTS.md); the agent's daily steps are in
[`.claude/skills/aoc-day/SKILL.md`](.claude/skills/aoc-day/SKILL.md).

## Layout

| Folder        | What                                                               |
| ------------- | ------------------------------------------------------------------ |
| `2018`-`2021` | Older setups, each day in its own folder. History, no changes.     |
| `2022`-`2026` | One [aocrunner](https://github.com/caderek/aocrunner) project per year. |
| `scripts/`    | `aoc.mjs`: prepare, fetch and run a day without the interactive runner. |

Inside a year:

```
.env                 AOC_SESSION_KEY=... (gitignored)
.aocrunner.json      results, solved flags and wrong attempts per day (aocrunner writes it)
README.md            badges and timings (aocrunner writes the parts between the tags)
src/template/        copied to src/dayXX for each new day
src/utils/           shared helpers: AocMap, Point, manhattanDistance, LinkedList
src/dayXX/           index.ts, README.md, input.txt (gitignored), puzzle.md (gitignored)
```

## Requirements

- Node 16.13 or newer.
- Yarn 4 (Corepack: `corepack enable`).
- The `session` cookie from adventofcode.com in `<year>/.env` as `AOC_SESSION_KEY=...`.
  The cookie expires after some weeks. When the script says the key is not accepted, copy a new
  one from the browser.

## Start a new year

1. Run `npx aocrunner init` in the repo root. Give the year as the directory name, pick TypeScript
   and Yarn.
2. Copy `src/utils` and `src/template` from the previous year.
3. Make sure the template test uses `expected: 0`, not `''`. aocrunner compares with `===`.
4. Put the session key in `<year>/.env`.
5. Run `yarn` in the year folder.
6. Commit as `init <year>`.

## A day with the agent

1. In the repo root, start Claude Code and type `/aoc-day` (or `/aoc-day 3` for another day).
2. The agent fetches the puzzle and input, writes the tests and the solution, and runs it.
3. The agent shows the answer and a short ELI5 explanation. The explanation also goes in the day
   `README.md`.
4. In a second terminal, run `yarn start <day>` in the year folder. Type `s` to send.
5. Tell the agent "part 1 accepted" (or "rejected, too high"). The agent continues with part 2.
6. Commit.

## A day without the agent

1. Run `yarn start <day>` in the year folder. aocrunner creates the day, downloads the input, and runs
   again on each save.
2. Paste the example into `tests`, keep `onlyTests: true` until the tests pass.
3. Set `onlyTests: false`, check the answer, type `s`.

## Commits

Short messages, one per milestone: `Day 4 WiP`, `Day 5 p1`, `Day 5 p2`, `Day 7` (both parts
at once). A day that stays unfinished gets `Day 17 stopped trying`.

## Notes

- `scripts/aoc.mjs` sends a generic User-Agent. Advent of Code asks automated tools to put contact
  details in it. Change `userAgent` in the script to add yours.
- A full `yarn build` fails when a file name in `src` has a space in it.
