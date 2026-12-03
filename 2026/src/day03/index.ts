import run from 'aocrunner';
import { AocMap } from '../utils/map.js';

const parseInput = (rawInput: string) => new AocMap(rawInput);

const part1 = (rawInput: string) => {
  const map = parseInput(rawInput);

  let squares = 0;
  for (let y = 0; y < map.rows; y++) {
    for (let x = 0; x < map.columns; x++) {
      if (map.get(x, y) !== '#') {
        continue;
      }

      for (let size = 1; x + size < map.columns && y + size < map.rows; size++) {
        if (
          map.get(x + size, y) === '#' &&
          map.get(x, y + size) === '#' &&
          map.get(x + size, y + size) === '#'
        ) {
          squares++;
        }
      }
    }
  }

  return squares;
};

const part2 = (rawInput: string) => {
  const map = parseInput(rawInput);

  let squares = 0;
  for (let y = 0; y < map.rows; y++) {
    for (let x = 0; x < map.columns; x++) {
      if (map.get(x, y) !== '#') {
        continue;
      }

      for (let dx = 1; x + dx < map.columns && y + dx < map.rows; dx++) {
        for (let dy = 0; x - dy >= 0 && y + dx + dy < map.rows; dy++) {
          if (
            map.get(x + dx, y + dy) === '#' &&
            map.get(x - dy, y + dx) === '#' &&
            map.get(x + dx - dy, y + dy + dx) === '#'
          ) {
            squares++;
          }
        }
      }
    }
  }

  return squares;
};

run({
  part1: {
    tests: [
      {
        input: `#...#
.....
.....
.....
#...#`,
        expected: 1,
      },
      {
        input: `.#..#
.....
.....
.#..#
.....`,
        expected: 1,
      },
      {
        input: `.....
.....
.##..
.##..
.....`,
        expected: 1,
      },
      {
        input: `#.###
.##.#
##.##
.#.#.
.##.#`,
        expected: 1,
      },
      {
        input: `#..#
.##.
.##.
#..#`,
        expected: 2,
      },
      {
        input: `#...#
.....
..#.#
.....
#.#.#`,
        expected: 2,
      },
      {
        input: `#...#..
.......
..#...#
.......
#...#..
.......
..#...#`,
        expected: 2,
      },
      {
        input: `.##..
.##.#
.....
#.##.
..##.`,
        expected: 2,
      },
      {
        input: `#.#.#
.....
#.#.#
.....
#.#.#`,
        expected: 5,
      },
      {
        input: `#####
#####
#####
#####
#####`,
        expected: 30,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `#...#
.....
.....
.....
#...#`,
        expected: 1,
      },
      {
        input: `.#...
....#
.....
#....
...#.`,
        expected: 1,
      },
      {
        input: `..#..
.....
#...#
.....
..#..`,
        expected: 1,
      },
      {
        input: `....#..
.......
#......
.......
......#
.......
..#....`,
        expected: 1,
      },
      {
        input: `#..#..#
.......
.......
#..#..#
.......
.......
#..#..#`,
        expected: 6,
      },
      {
        input: `..#....
....#..
.#....#
...#...
#....#.
..#....
....#..`,
        expected: 6,
      },
      {
        input: `#.###
.##.#
##.##
.#.#.
.##.#`,
        expected: 5,
      },
      {
        input: `#######
#######
#######
#######
#######
#######
#######`,
        expected: 196,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
