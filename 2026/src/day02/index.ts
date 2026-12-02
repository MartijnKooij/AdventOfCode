import run from 'aocrunner';

const colors = 'roygbv';

const parseInput = (rawInput: string) =>
  rawInput
    .trim()
    .split('')
    .map((color) => colors.indexOf(color));

const part1 = (rawInput: string) => {
  const program = parseInput(rawInput);

  let position = 0;
  let distance = 0;
  for (const target of program) {
    const step = ((target - position + 5) % 6) + 1;
    distance += step;
    position = target;
  }

  return distance;
};

const part2 = (rawInput: string) => {
  const program = parseInput(rawInput);

  const counts = [0, 0, 0, 0, 0, 0];
  for (const color of program) {
    counts[color]++;
  }

  let position = 0;
  let distance = 0;
  for (let i = 0; i < program.length; i++) {
    for (let step = 6; step >= 1; step--) {
      const target = (position + step) % 6;
      if (counts[target] > 0) {
        counts[target]--;
        distance += step;
        position = target;
        break;
      }
    }
  }

  return distance;
};

run({
  part1: {
    tests: [
      { input: `obbvb`, expected: 16 },
      { input: `roygbv`, expected: 11 },
      { input: `vbgyor`, expected: 30 },
      { input: `vvvvvv`, expected: 35 },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      { input: `rybryb`, expected: 32 },
      { input: `vrvbvg`, expected: 33 },
      { input: `groovyyoyo`, expected: 55 },
      { input: `roygbvroygbvroygbv`, expected: 103 },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
