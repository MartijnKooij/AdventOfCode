import run from 'aocrunner';

type Instruction = {
  subtract: boolean;
  value: number;
  condition?: '<' | '>';
  limit: number;
};

const parseInput = (rawInput: string): Instruction[] =>
  rawInput.split('\n').map((line) => {
    const match = line
      .trim()
      .match(/^acc = (?:acc \+ (-?\d+)|(-?\d+) - acc)(?: if acc ([<>]) (-?\d+))?$/);
    if (!match) throw new Error(`Unknown line: ${line}`);
    const [, addValue, subtractValue, condition, limit] = match;
    return {
      subtract: subtractValue !== undefined,
      value: Number(addValue ?? subtractValue),
      condition: condition as '<' | '>' | undefined,
      limit: Number(limit),
    };
  });

const runProgram = (program: Instruction[], start: number) => {
  let acc = start;
  for (const { subtract, value, condition, limit } of program) {
    if (condition === '<' && !(acc < limit)) continue;
    if (condition === '>' && !(acc > limit)) continue;
    acc = subtract ? value - acc : acc + value;
  }
  return acc;
};

const part1 = (rawInput: string) => {
  const program = parseInput(rawInput);

  return runProgram(program, 2026);
};

type Range = { lo: number; hi: number; count: bigint };

const applyLine = (ranges: Range[], line: Instruction): Range[] => {
  const { subtract, value, condition, limit } = line;
  const pieces: Range[] = [];
  for (const range of ranges) {
    let pass = range;
    let fail: Range | undefined;
    if (condition === '<') {
      pass = { ...range, hi: Math.min(range.hi, limit - 1) };
      fail = { ...range, lo: Math.max(range.lo, limit) };
    }
    if (condition === '>') {
      pass = { ...range, lo: Math.max(range.lo, limit + 1) };
      fail = { ...range, hi: Math.min(range.hi, limit) };
    }
    if (fail && fail.lo <= fail.hi) pieces.push(fail);
    if (pass.lo > pass.hi) continue;
    pieces.push(
      subtract
        ? { lo: value - pass.hi, hi: value - pass.lo, count: pass.count }
        : { lo: pass.lo + value, hi: pass.hi + value, count: pass.count },
    );
  }

  const changes = new Map<number, bigint>();
  for (const { lo, hi, count } of pieces) {
    changes.set(lo, (changes.get(lo) ?? 0n) + count);
    if (hi !== Infinity) changes.set(hi + 1, (changes.get(hi + 1) ?? 0n) - count);
  }
  const points = [...changes.keys()].sort((a, b) => a - b);

  const merged: Range[] = [];
  let count = 0n;
  for (let i = 0; i < points.length; i++) {
    count += changes.get(points[i])!;
    if (count === 0n) continue;
    const lo = points[i];
    const hi = i + 1 < points.length ? points[i + 1] - 1 : Infinity;
    const last = merged[merged.length - 1];
    if (last && last.count === count && last.hi + 1 === lo) {
      last.hi = hi;
    } else {
      merged.push({ lo, hi, count });
    }
  }
  return merged;
};

const part2 = (rawInput: string) => {
  const program = parseInput(rawInput);
  const target = 2026;

  let ranges: Range[] = [{ lo: -Infinity, hi: Infinity, count: 1n }];
  for (const line of program) {
    ranges = applyLine(ranges, line);
  }

  const hit = ranges.find(({ lo, hi }) => lo <= target && target <= hi);
  return Number(hit?.count ?? 0n);
};

run({
  part1: {
    tests: [
      {
        input: `
          acc = acc + 48 if acc < 460
          acc = 1538 - acc
          acc = 2109 - acc if acc > 1055
          acc = acc + 513
          acc = acc + -8 if acc > 1554
          acc = 3937 - acc
          acc = 4773 - acc if acc > 2385
          acc = acc + 1 if acc > 2380
          acc = 4765 - acc if acc < 2382
          acc = acc + -1 if acc < 2384
          acc = 4769 - acc if acc < 2385
          acc = acc + -359
        `,
        expected: 3545,
      },
      {
        input: `
          acc = -5000 - acc if acc > -100
          acc = acc + 10 if acc < -7000
          acc = -20 - acc
        `,
        expected: 6996,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `
          acc = acc + 48 if acc < 460
          acc = 1538 - acc
          acc = 2109 - acc if acc > 1055
          acc = acc + 513
          acc = acc + -8 if acc > 1554
          acc = 3937 - acc
          acc = 4773 - acc if acc > 2385
          acc = acc + 1 if acc > 2380
          acc = 4765 - acc if acc < 2382
          acc = acc + -1 if acc < 2384
          acc = 4769 - acc if acc < 2385
          acc = acc + -359
        `,
        expected: 40,
      },
      {
        input: `
          acc = -5000 - acc if acc > -100
          acc = acc + 10 if acc < -7000
          acc = -20 - acc
        `,
        expected: 1,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
