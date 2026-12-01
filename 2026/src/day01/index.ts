import run from 'aocrunner';

const parseInput = (rawInput: string) =>
  rawInput.split('\n').map((line) => Number(line));

const countIds = (ids: number[]) => {
  const counts = new Map<number, number>();
  for (const id of ids) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return [...counts.entries()];
};

const multiplyIds = (pairs: [number, number][]) => {
  let answer = 1;
  for (const [id] of pairs) {
    answer *= id;
  }
  return answer;
};

const part1 = (rawInput: string) => {
  const ids = parseInput(rawInput);

  const mostCommon = countIds(ids)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  return multiplyIds(mostCommon);
};

const part2 = (rawInput: string) => {
  const ids = parseInput(rawInput);

  const leastCommon = countIds(ids)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3);

  return multiplyIds(leastCommon);
};

run({
  part1: {
    tests: [
      {
        input: `
57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76
`,
        expected: 186276,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `
57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76
`,
        expected: 193050,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
