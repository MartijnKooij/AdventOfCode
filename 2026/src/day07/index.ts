import run from 'aocrunner';

type Point = { x: number; y: number };

type Rule =
  | { name: string; kind: 'at'; point: Point }
  | { name: string; kind: 'offset'; from: string; dx: number; dy: number }
  | { name: string; kind: 'between'; a: string; b: string };

const parseInput = (rawInput: string) => {
  const rules: Rule[] = [];
  for (const line of rawInput.split('\n')) {
    let match = line.match(/^(\w+) is at (-?\d+),(-?\d+)$/);
    if (match) {
      rules.push({
        name: match[1],
        kind: 'at',
        point: { x: Number(match[2]), y: Number(match[3]) },
      });
      continue;
    }
    match = line.match(/^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$/);
    if (match) {
      rules.push({
        name: match[1],
        kind: 'offset',
        from: match[4],
        dx: Number(match[2]),
        dy: Number(match[3]),
      });
      continue;
    }
    match = line.match(/^(\w+) is between (\w+) and (\w+)$/);
    if (match) {
      rules.push({ name: match[1], kind: 'between', a: match[2], b: match[3] });
      continue;
    }
    throw new Error(`Unknown line: ${line}`);
  }
  return rules;
};

const apply = (rule: Rule, known: Map<string, Point>): Point | undefined => {
  if (rule.kind === 'at') return rule.point;
  if (rule.kind === 'offset') {
    const from = known.get(rule.from);
    return from && { x: from.x + rule.dx, y: from.y + rule.dy };
  }
  const a = known.get(rule.a);
  const b = known.get(rule.b);
  return a && b && { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
};

const locateAll = (rules: Rule[]) => {
  const known = new Map<string, Point>();
  let changed = true;
  while (changed) {
    changed = false;
    for (const rule of rules) {
      if (known.has(rule.name)) continue;
      const point = apply(rule, known);
      if (point) {
        known.set(rule.name, point);
        changed = true;
      }
    }
  }
  return known;
};

const part1 = (rawInput: string) => {
  const known = locateAll(parseInput(rawInput));
  const shovel = known.get('SHOVEL');
  if (!shovel) throw new Error('The SHOVEL cannot be found');
  return `${shovel.x},${shovel.y}`;
};

const EPSILON = 1e-9;

const toEquations = (rules: Rule[]) => {
  const columns = new Map<string, number>();
  const column = (name: string) => {
    if (!columns.has(name)) columns.set(name, columns.size);
    return columns.get(name)!;
  };
  const equations: { terms: [number, number][]; x: number; y: number }[] = [];
  for (const rule of rules) {
    if (rule.kind === 'at') {
      equations.push({ terms: [[column(rule.name), 1]], ...rule.point });
    } else if (rule.kind === 'offset') {
      equations.push({
        terms: [
          [column(rule.name), 1],
          [column(rule.from), -1],
        ],
        x: rule.dx,
        y: rule.dy,
      });
    } else {
      equations.push({
        terms: [
          [column(rule.name), 2],
          [column(rule.a), -1],
          [column(rule.b), -1],
        ],
        x: 0,
        y: 0,
      });
    }
  }
  const width = columns.size;
  const matrix = equations.map((equation) => {
    const row = new Float64Array(width + 2);
    for (const [col, value] of equation.terms) row[col] += value;
    row[width] = equation.x;
    row[width + 1] = equation.y;
    return row;
  });
  return { columns, matrix, width };
};

const solveFor = (rules: Rule[], name: string): Point | undefined => {
  const { columns, matrix, width } = toEquations(rules);
  const pivotRowOf = new Map<number, number>();
  let rank = 0;
  for (let col = 0; col < width && rank < matrix.length; col++) {
    let best = rank;
    for (let row = rank + 1; row < matrix.length; row++) {
      if (Math.abs(matrix[row][col]) > Math.abs(matrix[best][col])) best = row;
    }
    if (Math.abs(matrix[best][col]) < EPSILON) continue;
    [matrix[rank], matrix[best]] = [matrix[best], matrix[rank]];
    const pivot = matrix[rank][col];
    for (let k = 0; k < width + 2; k++) matrix[rank][k] /= pivot;
    for (let row = 0; row < matrix.length; row++) {
      const factor = matrix[row][col];
      if (row === rank || factor === 0) continue;
      for (let k = 0; k < width + 2; k++) {
        matrix[row][k] -= factor * matrix[rank][k];
      }
    }
    pivotRowOf.set(col, rank);
    rank++;
  }

  const col = columns.get(name);
  if (col === undefined) return undefined;
  const row = pivotRowOf.get(col);
  if (row === undefined) return undefined;
  for (let k = 0; k < width; k++) {
    if (k !== col && Math.abs(matrix[row][k]) > EPSILON) return undefined;
  }
  // Floating point leaves tiny noise such as 17537.000000000004.
  const clean = (value: number) => Math.round(value * 1e6) / 1e6;
  return { x: clean(matrix[row][width]), y: clean(matrix[row][width + 1]) };
};

const part2 = (rawInput: string) => {
  const x = solveFor(parseInput(rawInput), 'X');
  if (!x) throw new Error('The X cannot be found');
  return `${x.x},${x.y}`;
};

run({
  part1: {
    tests: [
      {
        input: `
          A is at 10606,13707
          B is +17,-161 from A
          C is -91,+60 from D
          E is at 10379,13888
          G is +0,-0 from H
          SHOVEL is between F and C
          F is at 9960,13817
          D is between E and B
        `,
        expected: '10185,13797',
      },
      {
        input: `
          A is at 0,0
          B is at 4,2
          SHOVEL is between A and B
          SHOVEL is +1,+1 from NOWHERE
          C is +1,+0 from D
          D is between C and A
        `,
        expected: '2,1',
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `
          A is at 10606,13707
          B is +17,-161 from A
          C is -91,+60 from D
          E is at 10379,13888
          G is +0,-0 from H
          SHOVEL is between F and C
          F is at 9960,13817
          D is between E and B
          X is +0,+0 from SHOVEL
        `,
        expected: '10185,13797',
      },
      {
        input: `
          Z is at 10,10
          Z is between P and Q
          P is +4,+2 from Q
          X is +1,+1 from P
        `,
        expected: '13,12',
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
