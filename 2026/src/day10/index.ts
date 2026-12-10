import run from 'aocrunner';
import { AocMap } from '../utils/map.js';

const parseInput = (rawInput: string) => rawInput.split(/\n\s*\n/).map((region) => new AocMap(region));

const directions = [
  { x: 0, y: -1 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 1, y: 0 },
];

const stepsToShelter = (map: AocMap, start: { x: number; y: number }) => {
  const seen = new Set<string>([`${start.x},${start.y}`]);
  let frontier = [start];
  let steps = 0;

  while (frontier.length > 0) {
    const next: { x: number; y: number }[] = [];
    for (const position of frontier) {
      if (map.get(position.x, position.y) === 'S') {
        return steps;
      }
      for (const direction of directions) {
        const x = position.x + direction.x;
        const y = position.y + direction.y;
        const tile = map.tryGet(x, y);
        if (tile === null || tile === '#' || seen.has(`${x},${y}`)) {
          continue;
        }
        seen.add(`${x},${y}`);
        next.push({ x, y });
      }
    }
    frontier = next;
    steps++;
  }

  throw new Error(`No shelter reachable from ${start.x},${start.y}`);
};

const fewestInstructions = (map: AocMap) => {
  let total = 0;
  for (let y = 0; y < map.rows; y++) {
    for (let x = 0; x < map.columns; x++) {
      if (map.get(x, y) === '@') {
        total += stepsToShelter(map, { x, y });
      }
    }
  }
  return total;
};

const part1 = (rawInput: string) => {
  const regions = parseInput(rawInput);

  let answer = 1;
  for (const region of regions) {
    answer *= fewestInstructions(region);
  }
  return answer;
};

type Maze = {
  size: number;
  shelter: number;
  moves: number[][];
  movedFrom: number[][][];
};

const buildMazes = (map: AocMap) => {
  const mazes: Maze[] = [];
  for (let y = 0; y < map.rows; y++) {
    for (let x = 0; x < map.columns; x++) {
      if (map.get(x, y) !== '@') {
        continue;
      }

      const cellIndex = new Map<string, number>([[`${x},${y}`, 0]]);
      const cells = [{ x, y }];
      const stack = [{ x, y }];
      while (stack.length > 0) {
        const cell = stack.pop()!;
        for (const direction of directions) {
          const nx = cell.x + direction.x;
          const ny = cell.y + direction.y;
          const tile = map.tryGet(nx, ny);
          if (tile === null || tile === '#' || cellIndex.has(`${nx},${ny}`)) {
            continue;
          }
          cellIndex.set(`${nx},${ny}`, cells.length);
          cells.push({ x: nx, y: ny });
          stack.push({ x: nx, y: ny });
        }
      }

      const moves = directions.map((direction) =>
        cells.map(
          (cell, index) => cellIndex.get(`${cell.x + direction.x},${cell.y + direction.y}`) ?? index,
        ),
      );
      const movedFrom = moves.map((move) => {
        const from: number[][] = cells.map(() => []);
        move.forEach((to, index) => from[to].push(index));
        return from;
      });
      const shelter = cells.findIndex((cell) => map.get(cell.x, cell.y) === 'S');

      mazes.push({ size: cells.length, shelter, moves, movedFrom });
    }
  }
  return mazes;
};

const groupsOf = (count: number, groupSize: number) => {
  const groups: number[][] = [];
  const pick = (first: number, group: number[]) => {
    if (group.length === groupSize) {
      groups.push([...group]);
      return;
    }
    for (let i = first; i < count; i++) {
      group.push(i);
      pick(i + 1, group);
      group.pop();
    }
  };
  pick(0, []);
  return groups;
};

const stepsToGoalForGroup = (mazes: Maze[], members: number[]) => {
  const sizes = members.map((member) => mazes[member].size);
  const encode = (positions: number[]) =>
    positions.reduce((code, position, i) => code * sizes[i] + position, 0);
  const steps = new Int16Array(sizes.reduce((a, b) => a * b, 1)).fill(-1);

  const goal = members.map((member) => mazes[member].shelter);
  steps[encode(goal)] = 0;
  let frontier = [goal];
  let distance = 0;
  while (frontier.length > 0) {
    distance++;
    const next: number[][] = [];
    for (const positions of frontier) {
      for (let direction = 0; direction < directions.length; direction++) {
        let previous: number[][] = [[]];
        for (let i = 0; i < members.length; i++) {
          const options = mazes[members[i]].movedFrom[direction][positions[i]];
          previous = previous.flatMap((partial) => options.map((option) => [...partial, option]));
        }
        for (const candidate of previous) {
          const code = encode(candidate);
          if (steps[code] === -1) {
            steps[code] = distance;
            next.push(candidate);
          }
        }
      }
    }
    frontier = next;
  }

  return (positions: number[]) => {
    let code = 0;
    for (let i = 0; i < members.length; i++) {
      code = code * sizes[i] + positions[members[i]];
    }
    return steps[code];
  };
};

const fewestBroadcasts = (map: AocMap) => {
  const mazes = buildMazes(map);
  const groupSize = Math.min(3, mazes.length);
  const groupSteps = groupsOf(mazes.length, groupSize).map((members) =>
    stepsToGoalForGroup(mazes, members),
  );
  const lowerBound = (positions: number[]) => {
    let bound = 0;
    for (const steps of groupSteps) {
      bound = Math.max(bound, steps(positions));
    }
    return bound;
  };

  const start = mazes.map(() => 0);
  const goalKey = mazes.map((maze) => maze.shelter).join(',');
  const bestSteps = new Map<string, number>([[start.join(','), 0]]);
  // A bucket per estimated total: the estimate is a small whole number, so no priority queue is needed.
  const buckets: { positions: number[]; steps: number }[][] = [];
  buckets[lowerBound(start)] = [{ positions: start, steps: 0 }];

  for (let estimate = 0; estimate < buckets.length; estimate++) {
    const bucket = buckets[estimate] ?? [];
    while (bucket.length > 0) {
      const { positions, steps } = bucket.pop()!;
      const key = positions.join(',');
      if (bestSteps.get(key)! < steps) {
        continue;
      }
      if (key === goalKey) {
        return steps;
      }

      for (let direction = 0; direction < directions.length; direction++) {
        const next = positions.map((position, i) => mazes[i].moves[direction][position]);
        const nextKey = next.join(',');
        const known = bestSteps.get(nextKey);
        if (known !== undefined && known <= steps + 1) {
          continue;
        }
        bestSteps.set(nextKey, steps + 1);
        (buckets[steps + 1 + lowerBound(next)] ??= []).push({ positions: next, steps: steps + 1 });
      }
    }
  }

  throw new Error('No broadcast sequence brings every robot to its shelter');
};

const part2 = (rawInput: string) => {
  const regions = parseInput(rawInput);

  let answer = 1;
  for (const region of regions) {
    answer *= fewestBroadcasts(region);
  }
  return answer;
};

run({
  part1: {
    tests: [
      {
        input: `
###################
#@#...#@....#@....#
#.#.#.#.###.#.#####
#...#.#.#.#.#.#...#
#.#####.#.#.#.#.#.#
#....S#...#S#...#S#
###################

#########################
#@..#.#@....#@..#.#@....#
#.###.#.#####.#.#.#####.#
#.....#.#...#.#.#.#.#...#
#####.#.#.###.###.#.#.###
#....S#....S#....S#....S#
#########################

#########################
#@..#...#@....#.#@......#
#.#.#.#.#.#####.#.#.#####
#.#...#.#.#.....#.#.....#
#.#######.#.###.#.#####.#
#...#...#.#...#.#.#...#.#
#.#.#.###.###.#.#.###.#.#
#.#....S#.....#S#...#..S#
#########################
`,
        expected: 48384,
      },
      {
        input: `
###################
#@#...#@....#@....#
#.#.#.#.###.#.#####
#...#.#.#.#.#.#...#
#.#####.#.#.#.#.#.#
#....S#...#S#...#S#
###################
`,
        expected: 28,
      },
      {
        input: `
#########################
#@..#.#@....#@..#.#@....#
#.###.#.#####.#.#.#####.#
#.....#.#...#.#.#.#.#...#
#####.#.#.###.###.#.#.###
#....S#....S#....S#....S#
#########################
`,
        expected: 36,
      },
      {
        input: `
#########################
#@..#...#@....#.#@......#
#.#.#.#.#.#####.#.#.#####
#.#...#.#.#.....#.#.....#
#.#######.#.###.#.#####.#
#...#...#.#...#.#.#...#.#
#.#.#.###.###.#.#.###.#.#
#.#....S#.....#S#...#..S#
#########################
`,
        expected: 48,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `
###################
#@#...#@....#@....#
#.#.#.#.###.#.#####
#...#.#.#.#.#.#...#
#.#####.#.#.#.#.#.#
#....S#...#S#...#S#
###################

#########################
#@..#.#@....#@..#.#@....#
#.###.#.#####.#.#.#####.#
#.....#.#...#.#.#.#.#...#
#####.#.#.###.###.#.#.###
#....S#....S#....S#....S#
#########################

#########################
#@..#...#@....#.#@......#
#.#.#.#.#.#####.#.#.#####
#.#...#.#.#.....#.#.....#
#.#######.#.###.#.#####.#
#...#...#.#...#.#.#...#.#
#.#.#.###.###.#.#.###.#.#
#.#....S#.....#S#...#..S#
#########################
`,
        expected: 11424,
      },
      {
        input: `
###################
#@#...#@....#@....#
#.#.#.#.###.#.#####
#...#.#.#.#.#.#...#
#.#####.#.#.#.#.#.#
#....S#...#S#...#S#
###################
`,
        expected: 21,
      },
      {
        input: `
#########################
#@..#.#@....#@..#.#@....#
#.###.#.#####.#.#.#####.#
#.....#.#...#.#.#.#.#...#
#####.#.#.###.###.#.#.###
#....S#....S#....S#....S#
#########################
`,
        expected: 16,
      },
      {
        input: `
#########################
#@..#...#@....#.#@......#
#.#.#.#.#.#####.#.#.#####
#.#...#.#.#.....#.#.....#
#.#######.#.###.#.#####.#
#...#...#.#...#.#.#...#.#
#.#.#.###.###.#.#.###.#.#
#.#....S#.....#S#...#..S#
#########################
`,
        expected: 34,
      },
      {
        input: `
########
#@.S#@S#
########
`,
        expected: 2,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
