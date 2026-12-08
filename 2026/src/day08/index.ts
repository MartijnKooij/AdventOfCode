import run from 'aocrunner';

const parseInput = (rawInput: string) => {
  const [seedLine, startLine, lengthLine] = rawInput.split('\n');
  return {
    seed: seedLine.split(': ')[1].trim(),
    start: Number(startLine.split(': ')[1]),
    length: Number(lengthLine.split(': ')[1]),
  };
};

const extend = (seed: string, minLength: number) => {
  let word = seed;
  let step = 1;
  while (word.length < minLength) {
    const copied = word.slice(step - 1, 2 * step - 1);
    word += [...copied].reverse().join('');
    step++;
  }
  return word;
};

const part1 = (rawInput: string) => {
  const { seed, start, length } = parseInput(rawInput);
  const lastPosition = start + length - 1;

  const word = extend(seed, lastPosition);

  return word.slice(start - 1, lastPosition);
};

const lengthAfter = (seedLength: number, step: number) =>
  seedLength + (step * (step + 1)) / 2;

const letterAt = (seed: string, position: number) => {
  while (position > seed.length) {
    let step = Math.floor(Math.sqrt(2 * (position - seed.length)));
    while (lengthAfter(seed.length, step) < position) step++;
    while (step > 1 && lengthAfter(seed.length, step - 1) >= position) step--;

    const offset = position - lengthAfter(seed.length, step - 1) - 1;
    position = step + (step - 1 - offset);
  }
  return seed[position - 1];
};

const part2 = (rawInput: string) => {
  const { seed, start, length } = parseInput(rawInput);
  const realStart = start + 100000000000000;

  let password = '';
  for (let position = realStart; position < realStart + length; position++) {
    password += letterAt(seed, position);
  }
  return password;
};

run({
  part1: {
    tests: [
      {
        input: `
          Seed: abcde
          Password start: 60
          Password length: 8
        `,
        expected: 'dceacbed',
      },
      {
        input: `
          Seed: abcde
          Password start: 2
          Password length: 3
        `,
        expected: 'bcd',
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `
          Seed: abcde
          Password start: 60
          Password length: 8
        `,
        expected: 'edebcaac',
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
