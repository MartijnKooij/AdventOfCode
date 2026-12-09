import run from 'aocrunner';

const SHAPES = ['|', '-', 'F', '7', 'L', 'J'];
const CONNECTS: Record<string, string> = {
  '|': 'NS',
  '-': 'EW',
  F: 'SE',
  '7': 'SW',
  L: 'NE',
  J: 'NW',
};
const PRINT_TIME: Record<string, number> = {
  '|': 2,
  '-': 3,
  F: 5,
  '7': 7,
  L: 11,
  J: 13,
};
const DIRECTIONS = [
  { side: 'N', opposite: 'S', dx: 0, dy: -1 },
  { side: 'S', opposite: 'N', dx: 0, dy: 1 },
  { side: 'E', opposite: 'W', dx: 1, dy: 0 },
  { side: 'W', opposite: 'E', dx: -1, dy: 0 },
];

const parseInput = (rawInput: string) => rawInput.split('\n').map((line) => line.split(''));

const fits = (board: string[][], x: number, y: number, shape: string) =>
  DIRECTIONS.every(({ side, opposite, dx, dy }) => {
    const connects = CONNECTS[shape].includes(side);
    const neighbour = board[y + dy]?.[x + dx];
    if (neighbour === undefined || neighbour === '#') return !connects;
    if (neighbour === '.') return true;
    return connects === CONNECTS[neighbour].includes(opposite);
  });

const deduce = (board: string[][]) => {
  let changed = true;
  while (changed) {
    changed = false;
    for (let y = 0; y < board.length; y++) {
      for (let x = 0; x < board[y].length; x++) {
        if (board[y][x] !== '.') continue;
        const possible = SHAPES.filter((shape) => fits(board, x, y, shape));
        if (possible.length === 1) {
          board[y][x] = possible[0];
          changed = true;
        }
      }
    }
  }
  return board;
};

const printTime = (board: string[][]) => {
  let answer = 0;
  for (let y = 0; y < board.length; y++) {
    for (let x = 0; x < board[y].length; x++) {
      const time = PRINT_TIME[board[y][x]];
      if (time) answer += time * (1 + y + 1000 * x);
    }
  }
  return answer;
};

const part1 = (rawInput: string) => {
  return printTime(deduce(parseInput(rawInput)));
};

const SIDES = ['N', 'S', 'E', 'W'];
const SHAPE_OF: Record<string, string> = { NS: '|', EW: '-', SE: 'F', SW: '7', NE: 'L', NW: 'J' };

type Link = { link: number; neighbour: number; side: string };
type State = { links: Int8Array; ends: Int32Array; onCount: number };

const UNKNOWN = -1;
const OFF = 0;
const ON = 1;

const solveLoop = (board: string[][]) => {
  const height = board.length;
  const width = board[0].length;
  const cellCount = board.flat().filter((tile) => tile !== '#').length;

  const linksOf: Link[][] = [];
  const cellsOf = new Map<number, [number, number]>();
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cell = y * width + x;
      linksOf[cell] = [];
      if (board[y][x] === '#') continue;
      for (const { side, dx, dy } of DIRECTIONS) {
        const nx = x + dx;
        const ny = y + dy;
        if (board[ny]?.[nx] === undefined || board[ny][nx] === '#') continue;
        const neighbour = ny * width + nx;
        const owner = Math.min(cell, neighbour);
        const link = 2 * owner + (dy === 0 ? 0 : 1);
        linksOf[cell].push({ link, neighbour, side });
        cellsOf.set(link, [owner, Math.max(cell, neighbour)]);
      }
    }
  }

  const degree = (state: State, cell: number) =>
    linksOf[cell].filter(({ link }) => state.links[link] === ON).length;

  const linkBetween = (a: number, b: number) =>
    linksOf[a].find(({ neighbour }) => neighbour === b)?.link;

  const setLink = (state: State, link: number, value: number, queue: number[]): boolean => {
    if (state.links[link] === value) return true;
    if (state.links[link] !== UNKNOWN) return false;
    const [a, b] = cellsOf.get(link)!;
    if (value === ON) {
      if (degree(state, a) === 2 || degree(state, b) === 2) return false;
      const endA = state.ends[a];
      const endB = state.ends[b];
      state.links[link] = ON;
      state.onCount++;
      queue.push(a, b);
      if (endA === b) return state.onCount === cellCount;
      state.ends[endA] = endB;
      state.ends[endB] = endA;
      const closing = linkBetween(endA, endB);
      if (closing !== undefined && closing !== link && state.onCount + 1 !== cellCount) {
        if (!setLink(state, closing, OFF, queue)) return false;
      }
    } else {
      state.links[link] = OFF;
      queue.push(a, b);
    }
    return true;
  };

  const propagate = (state: State, queue: number[]) => {
    while (queue.length > 0) {
      const cell = queue.pop()!;
      let on = 0;
      const unknown: number[] = [];
      for (const { link } of linksOf[cell]) {
        if (state.links[link] === ON) on++;
        else if (state.links[link] === UNKNOWN) unknown.push(link);
      }
      if (on > 2 || on + unknown.length < 2) return false;
      if (unknown.length === 0) continue;
      const value = on === 2 ? OFF : on + unknown.length === 2 ? ON : UNKNOWN;
      if (value === UNKNOWN) continue;
      for (const link of unknown) {
        if (!setLink(state, link, value, queue)) return false;
      }
    }
    return true;
  };

  const state: State = {
    links: new Int8Array(2 * height * width).fill(OFF),
    ends: new Int32Array(height * width).map((_, cell) => cell),
    onCount: 0,
  };
  for (const link of cellsOf.keys()) state.links[link] = UNKNOWN;
  const queue: number[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cell = y * width + x;
      const shape = board[y][x];
      if (shape === '#') continue;
      queue.push(cell);
      if (!CONNECTS[shape]) continue;
      for (const side of SIDES) {
        const found = linksOf[cell].find((link) => link.side === side);
        const wanted = CONNECTS[shape].includes(side);
        if (!found && wanted) return undefined;
        if (found && !setLink(state, found.link, wanted ? ON : OFF, queue)) return undefined;
      }
    }
  }

  if (!propagate(state, queue) || state.onCount !== cellCount) return undefined;
  return board.map((row, y) =>
    row.map((tile, x) => {
      if (tile === '#') return tile;
      const sides = linksOf[y * width + x]
        .filter(({ link }) => state.links[link] === ON)
        .map(({ side }) => side);
      return SHAPE_OF[SIDES.filter((side) => sides.includes(side)).join('')];
    }),
  );
};

const part2 = (rawInput: string) => {
  const board = solveLoop(parseInput(rawInput));
  if (!board) return;

  return printTime(board);
};

run({
  part1: {
    tests: [
      {
        input: `
          ...#..
          ......
          F...F.
          L..7..
          ......
          ...#..
        `,
        expected: 290521,
      },
      {
        input: `
          F-7
          |#|
          L-J
        `,
        expected: 50104,
      },
      {
        input: `
          ..........
          .|.F..|...
          ..|....-..
          ...L.F-..J
          L...#...-.
          .....-...|
          ..7#L..|..
          |.........
          ..||..-.-.
          ..........
        `,
        expected: 1853455,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `
          ...#..
          ......
          F...F.
          L..7..
          ......
          ...#..
        `,
        expected: 662985,
      },
      {
        input: `
          F-7
          |#|
          L-J
        `,
        expected: 50104,
      },
      {
        input: `
          ..........
          .|.F..|...
          ..|....-..
          ...L.F-..J
          L...#...-.
          .....-...|
          ..7#L..|..
          |.........
          ..||..-.-.
          ..........
        `,
        expected: 2663193,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
